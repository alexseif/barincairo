<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\VenueRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: VenueRepository::class)]
#[ORM\Table(name: 'venues')]
#[ORM\Index(name: 'idx_venues_area', columns: ['area'])]
#[ORM\Index(name: 'idx_venues_active_price', columns: ['is_active', 'price_range'])]
#[ORM\Index(name: 'idx_venues_lat_lng', columns: ['latitude', 'longitude'])]
#[ORM\HasLifecycleCallbacks]
class Venue
{
    public const AREA_LABELS = [
        'downtown' => 'Downtown Cairo',
        'zamalek' => 'Zamalek',
        'dokki' => 'Dokki',
    ];

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(inversedBy: 'venues')]
    #[ORM\JoinColumn(nullable: false)]
    private ?Category $category = null;

    #[ORM\Column(length: 120, unique: true)]
    private string $slug = '';

    #[ORM\Column(length: 160)]
    private string $name = '';

    #[ORM\Column(length: 160, nullable: true)]
    private ?string $nameAr = null;

    #[ORM\Column(length: 40)]
    private string $area = 'downtown';

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $description = null;

    #[ORM\Column(length: 255)]
    private string $address = '';

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $googleMapsUrl = null;

    #[ORM\Column(type: Types::FLOAT)]
    private float $latitude = 30.0444;

    #[ORM\Column(type: Types::FLOAT)]
    private float $longitude = 31.2389;

    #[ORM\Column(length: 10)]
    private string $priceRange = '$$';

    #[ORM\Column(length: 120, nullable: true)]
    private ?string $workingHours = null;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $vibeDescription = null;

    #[ORM\Column(length: 500, nullable: true)]
    private ?string $photoUrl = null;

    #[ORM\Column(length: 60, nullable: true)]
    private ?string $phone = null;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $instagramUrl = null;

    #[ORM\Column]
    private bool $isActive = true;

    /** @var Collection<int, VibeTag> */
    #[ORM\ManyToMany(targetEntity: VibeTag::class, inversedBy: 'venues')]
    #[ORM\JoinTable(name: 'venue_vibes')]
    private Collection $vibes;

    #[ORM\Column]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column]
    private \DateTimeImmutable $updatedAt;

    public function __construct()
    {
        $this->vibes = new ArrayCollection();
        $this->createdAt = new \DateTimeImmutable();
        $this->updatedAt = new \DateTimeImmutable();
    }

    #[ORM\PreUpdate]
    public function touchUpdatedAt(): void
    {
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function __toString(): string
    {
        return $this->name ?: $this->slug;
    }

    public function getAreaLabel(): string
    {
        return self::AREA_LABELS[$this->area] ?? ucfirst($this->area);
    }

    /** @return array<string, mixed> */
    public function toGeoJsonFeature(): array
    {
        $vibeSlugs = [];
        foreach ($this->vibes as $vibe) {
            $vibeSlugs[] = $vibe->getSlug();
        }
        sort($vibeSlugs);

        return [
            'type' => 'Feature',
            'geometry' => [
                'type' => 'Point',
                'coordinates' => [
                    (float) $this->longitude,
                    (float) $this->latitude,
                ],
            ],
            'properties' => [
                'id' => $this->id,
                'slug' => $this->slug,
                'name' => $this->name,
                'name_ar' => $this->nameAr,
                'area' => $this->area,
                'area_name' => $this->getAreaLabel(),
                'description' => $this->description,
                'address' => $this->address,
                'working_hours' => $this->workingHours,
                'price_range' => $this->priceRange,
                'vibe_description' => $this->vibeDescription,
                'photo_url' => $this->photoUrl,
                'google_maps_url' => $this->googleMapsUrl,
                'phone' => $this->phone,
                'instagram_url' => $this->instagramUrl,
                'category_slug' => $this->category?->getSlug() ?? 'pub',
                'category_name' => $this->category?->getName() ?? 'Bar',
                'vibes' => $vibeSlugs,
            ],
        ];
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getCategory(): ?Category
    {
        return $this->category;
    }

    public function setCategory(?Category $category): static
    {
        $this->category = $category;

        return $this;
    }

    public function getSlug(): string
    {
        return $this->slug;
    }

    public function setSlug(string $slug): static
    {
        $this->slug = $slug;

        return $this;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function setName(string $name): static
    {
        $this->name = $name;

        return $this;
    }

    public function getNameAr(): ?string
    {
        return $this->nameAr;
    }

    public function setNameAr(?string $nameAr): static
    {
        $this->nameAr = $nameAr;

        return $this;
    }

    public function getArea(): string
    {
        return $this->area;
    }

    public function setArea(string $area): static
    {
        $this->area = $area;

        return $this;
    }

    public function getDescription(): ?string
    {
        return $this->description;
    }

    public function setDescription(?string $description): static
    {
        $this->description = $description;

        return $this;
    }

    public function getAddress(): string
    {
        return $this->address;
    }

    public function setAddress(string $address): static
    {
        $this->address = $address;

        return $this;
    }

    public function getGoogleMapsUrl(): ?string
    {
        return $this->googleMapsUrl;
    }

    public function setGoogleMapsUrl(?string $googleMapsUrl): static
    {
        $this->googleMapsUrl = $googleMapsUrl;

        return $this;
    }

    public function getLatitude(): float
    {
        return $this->latitude;
    }

    public function setLatitude(float $latitude): static
    {
        $this->latitude = $latitude;

        return $this;
    }

    public function getLongitude(): float
    {
        return $this->longitude;
    }

    public function setLongitude(float $longitude): static
    {
        $this->longitude = $longitude;

        return $this;
    }

    public function getPriceRange(): string
    {
        return $this->priceRange;
    }

    public function setPriceRange(string $priceRange): static
    {
        $this->priceRange = $priceRange;

        return $this;
    }

    public function getWorkingHours(): ?string
    {
        return $this->workingHours;
    }

    public function setWorkingHours(?string $workingHours): static
    {
        $this->workingHours = $workingHours;

        return $this;
    }

    public function getVibeDescription(): ?string
    {
        return $this->vibeDescription;
    }

    public function setVibeDescription(?string $vibeDescription): static
    {
        $this->vibeDescription = $vibeDescription;

        return $this;
    }

    public function getPhotoUrl(): ?string
    {
        return $this->photoUrl;
    }

    public function setPhotoUrl(?string $photoUrl): static
    {
        $this->photoUrl = $photoUrl;

        return $this;
    }

    public function getPhone(): ?string
    {
        return $this->phone;
    }

    public function setPhone(?string $phone): static
    {
        $this->phone = $phone;

        return $this;
    }

    public function getInstagramUrl(): ?string
    {
        return $this->instagramUrl;
    }

    public function setInstagramUrl(?string $instagramUrl): static
    {
        $this->instagramUrl = $instagramUrl;

        return $this;
    }

    public function isActive(): bool
    {
        return $this->isActive;
    }

    public function setIsActive(bool $isActive): static
    {
        $this->isActive = $isActive;

        return $this;
    }

    /** @return Collection<int, VibeTag> */
    public function getVibes(): Collection
    {
        return $this->vibes;
    }

    public function addVibe(VibeTag $vibe): static
    {
        if (!$this->vibes->contains($vibe)) {
            $this->vibes->add($vibe);
        }

        return $this;
    }

    public function removeVibe(VibeTag $vibe): static
    {
        $this->vibes->removeElement($vibe);

        return $this;
    }

    public function clearVibes(): static
    {
        $this->vibes->clear();

        return $this;
    }

    public function getCreatedAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function getUpdatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }
}
