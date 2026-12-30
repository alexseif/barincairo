<?php

declare(strict_types=1);

namespace App\Command;

use App\Entity\AdminUser;
use App\Entity\Category;
use App\Entity\Venue;
use App\Entity\VibeTag;
use App\Repository\AdminUserRepository;
use App\Repository\CategoryRepository;
use App\Repository\VenueRepository;
use App\Repository\VibeTagRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

#[AsCommand(
    name: 'app:seed-venues',
    description: 'Seeds categories, vibe tags, Cairo bars (Downtown, Zamalek, Dokki), and admin user.'
)]
class SeedVenuesCommand extends Command
{
    private const CATEGORIES = [
        'historic-pub' => 'Historic Pub',
        'rooftop-bar' => 'Rooftop Bar',
        'bistro-lounge' => 'Bistro & Wine Bar',
        'cabaret-bar' => 'Live Cabaret & Bar',
        'speakeasy' => 'Hidden Bar',
        'pub' => 'Local Pub',
        'lounge' => 'Lounge Bar',
        'cocktail-bar' => 'Cocktail Bar',
    ];

    private const VIBES = [
        'old-times' => 'Old times',
        'ambient-music' => 'Chill music',
        'live-performance' => 'Live music',
        'oud-player' => 'Oud player',
        'dancy' => 'Dancy',
        'flirty' => 'Date night',
        'fancy' => 'Dress up',
        'authentic' => 'Local classic',
        'bohemian' => 'Artsy',
        'cozy' => 'Cozy',
        'local' => 'Neighborhood spot',
        'historic' => 'Historic',
        'spacious' => 'Roomy',
        'rooftop-views' => 'Great view',
    ];

    public function __construct(
        private readonly EntityManagerInterface $entityManager,
        private readonly CategoryRepository $categoryRepository,
        private readonly VibeTagRepository $vibeTagRepository,
        private readonly VenueRepository $venueRepository,
        private readonly AdminUserRepository $adminUserRepository,
        private readonly UserPasswordHasherInterface $passwordHasher,
        private readonly string $projectDir,
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        $this->seedAdminUser($io);
        $categoryMap = $this->seedCategories();
        $vibeMap = $this->seedVibes();

        $dataPath = $this->projectDir . '/data/cairo_bars.json';
        if (!is_file($dataPath)) {
            $io->error('Seed file not found at ' . $dataPath);

            return Command::FAILURE;
        }

        $raw = file_get_contents($dataPath);
        $bars = json_decode($raw ?: '[]', true);
        if (!is_array($bars)) {
            $io->error('Invalid JSON in ' . $dataPath);

            return Command::FAILURE;
        }

        $inserted = 0;
        $updated = 0;

        foreach ($bars as $bar) {
            if (!is_array($bar) || empty($bar['slug']) || empty($bar['name'])) {
                continue;
            }

            $slug = (string) $bar['slug'];
            $venue = $this->venueRepository->findOneBy(['slug' => $slug]);
            if ($venue === null) {
                $venue = new Venue();
                $venue->setSlug($slug);
                $this->entityManager->persist($venue);
                ++$inserted;
            } else {
                ++$updated;
            }

            $catSlug = (string) ($bar['category_slug'] ?? $bar['category'] ?? 'pub');
            $category = $categoryMap[$catSlug] ?? $categoryMap['pub'];

            $venue
                ->setName((string) $bar['name'])
                ->setNameAr(!empty($bar['name_ar']) ? (string) $bar['name_ar'] : null)
                ->setArea(strtolower((string) ($bar['area'] ?? 'downtown')))
                ->setCategory($category)
                ->setAddress((string) ($bar['address'] ?? 'Cairo, Egypt'))
                ->setLatitude((float) ($bar['lat'] ?? 30.0444))
                ->setLongitude((float) ($bar['lng'] ?? 31.2389))
                ->setPriceRange((string) ($bar['price_range'] ?? '$$'))
                ->setWorkingHours(!empty($bar['working_hours']) ? (string) $bar['working_hours'] : null)
                ->setVibeDescription(!empty($bar['vibe_description']) ? (string) $bar['vibe_description'] : null)
                ->setDescription(!empty($bar['description']) ? (string) $bar['description'] : null)
                ->setPhotoUrl(!empty($bar['photo_url']) ? (string) $bar['photo_url'] : null)
                ->setGoogleMapsUrl(!empty($bar['google_maps_url']) ? (string) $bar['google_maps_url'] : null)
                ->setPhone(!empty($bar['phone']) ? (string) $bar['phone'] : null)
                ->setInstagramUrl(!empty($bar['instagram_url']) ? (string) $bar['instagram_url'] : null)
                ->setIsActive(true);

            $venue->clearVibes();
            foreach ((array) ($bar['vibes'] ?? []) as $vibeSlug) {
                $vibeKey = (string) $vibeSlug;
                if (isset($vibeMap[$vibeKey])) {
                    $venue->addVibe($vibeMap[$vibeKey]);
                }
            }
        }

        $this->entityManager->flush();

        $io->success(sprintf(
            'Seeded Cairo bars! Added: %d, Updated: %d, Total in file: %d.',
            $inserted,
            $updated,
            count($bars)
        ));

        return Command::SUCCESS;
    }

    private function seedAdminUser(SymfonyStyle $io): void
    {
        $email = $_ENV['ADMIN_USERNAME'] ?? $_SERVER['ADMIN_USERNAME'] ?? 'admin@barincairo.com';
        $plainPassword = $_ENV['ADMIN_PASSWORD'] ?? $_SERVER['ADMIN_PASSWORD'] ?? 'supersecretadmin';

        $admin = $this->adminUserRepository->findOneBy(['email' => $email]);
        if ($admin === null) {
            $admin = new AdminUser();
            $admin->setEmail($email);
            $admin->setRoles(['ROLE_ADMIN']);
            $this->entityManager->persist($admin);
            $io->note('Created EasyAdmin user: ' . $email);
        }

        $admin->setPassword($this->passwordHasher->hashPassword($admin, $plainPassword));
        $this->entityManager->flush();
    }

    /** @return array<string, Category> */
    private function seedCategories(): array
    {
        $map = [];
        foreach (self::CATEGORIES as $slug => $name) {
            $cat = $this->categoryRepository->findOneBySlug($slug);
            if ($cat === null) {
                $cat = (new Category())->setSlug($slug)->setName($name);
                $this->entityManager->persist($cat);
            } else {
                $cat->setName($name);
            }
            $map[$slug] = $cat;
        }
        $this->entityManager->flush();

        return $map;
    }

    /** @return array<string, VibeTag> */
    private function seedVibes(): array
    {
        $map = [];
        foreach (self::VIBES as $slug => $name) {
            $vibe = $this->vibeTagRepository->findOneBySlug($slug);
            if ($vibe === null) {
                $vibe = (new VibeTag())->setSlug($slug)->setName($name);
                $this->entityManager->persist($vibe);
            } else {
                $vibe->setName($name);
            }
            $map[$slug] = $vibe;
        }
        $this->entityManager->flush();

        return $map;
    }
}
