<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\Venue;
use App\Repository\VenueRepository;

class SeoFileGenerator
{
    public function __construct(
        private readonly VenueRepository $venueRepository,
    ) {
    }

    public function renderSitemapXml(string $siteUrl = 'https://barincairo.com'): string
    {
        $siteUrl = rtrim($siteUrl, '/');
        $today = (new \DateTimeImmutable())->format('Y-m-d');
        $venues = $this->venueRepository->findActiveFiltered();

        $urls = [
            ['loc' => $siteUrl . '/', 'changefreq' => 'weekly', 'priority' => '1.0', 'lastmod' => $today],
            ['loc' => $siteUrl . '/venues', 'changefreq' => 'weekly', 'priority' => '0.9', 'lastmod' => $today],
        ];

        foreach ($venues as $venue) {
            $urls[] = [
                'loc' => $siteUrl . '/venue/' . rawurlencode($venue->getSlug()),
                'changefreq' => 'monthly',
                'priority' => '0.8',
                'lastmod' => $venue->getUpdatedAt()->format('Y-m-d'),
            ];
        }

        $xml = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
        $xml .= "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
        foreach ($urls as $item) {
            $xml .= "  <url>\n";
            $xml .= '    <loc>' . htmlspecialchars($item['loc'], ENT_XML1 | ENT_QUOTES, 'UTF-8') . "</loc>\n";
            $xml .= '    <lastmod>' . $item['lastmod'] . "</lastmod>\n";
            $xml .= '    <changefreq>' . $item['changefreq'] . "</changefreq>\n";
            $xml .= '    <priority>' . $item['priority'] . "</priority>\n";
            $xml .= "  </url>\n";
        }
        $xml .= "</urlset>\n";

        return $xml;
    }

    public function renderLlmsTxt(string $siteUrl = 'https://barincairo.com'): string
    {
        $siteUrl = rtrim($siteUrl, '/');
        $venues = $this->venueRepository->findActiveFiltered();
        $today = (new \DateTimeImmutable())->format('Y-m-d');

        $byArea = [
            'downtown' => [],
            'zamalek' => [],
            'dokki' => [],
        ];

        foreach ($venues as $venue) {
            $area = $venue->getArea();
            if (!isset($byArea[$area])) {
                $byArea[$area] = [];
            }
            $byArea[$area][] = $venue;
        }

        $total = count($venues);
        $lines = [
            '# barincairo.com - Simple Map of Bars in Cairo',
            '',
            sprintf(
                '> A friendly, plain-English map and directory of %d bars, pubs, rooftops, and late-night lounges across Downtown Cairo (Wust El Balad), Zamalek, and Dokki. Last updated: %s.',
                $total,
                $today
            ),
            '',
            '## Quick Facts',
            '- **Coverage**: Downtown Cairo (Wust El Balad), Zamalek, and Dokki',
            sprintf('- **Total Bars Listed**: %d verified spots', $total),
            '- **Price Scale**: $ (Budget / local baladi bar), $$ (Mid-range), $$$ (Upscale / hotel lounge or Nile rooftop)',
            '- **Bar Hops**: Small-group guided bar walks (max 6-8 people) available by WhatsApp or online request at ' . $siteUrl . '/#subscribe',
            '- **Live Map & Directory**: ' . $siteUrl . '/ and ' . $siteUrl . '/venues',
            '- **Public JSON Map Feed**: ' . $siteUrl . '/api/v1/venues',
            '',
        ];

        foreach (['downtown', 'zamalek', 'dokki'] as $areaSlug) {
            $areaVenues = $byArea[$areaSlug] ?? [];
            if ($areaVenues === []) {
                continue;
            }
            $areaLabel = Venue::AREA_LABELS[$areaSlug] ?? ucfirst($areaSlug);
            $lines[] = sprintf('## %s (%d Bars)', $areaLabel, count($areaVenues));
            $lines[] = '';

            foreach ($areaVenues as $index => $venue) {
                $num = $index + 1;
                $nameLine = $venue->getName();
                if ($venue->getNameAr()) {
                    $nameLine .= ' (' . $venue->getNameAr() . ')';
                }
                $vibes = [];
                foreach ($venue->getVibes() as $v) {
                    $vibes[] = $v->getName();
                }

                $lines[] = sprintf('### %d. %s', $num, $nameLine);
                $lines[] = '- **Type**: ' . ($venue->getCategory()?->getName() ?? 'Bar');
                $lines[] = '- **Neighborhood**: ' . $areaLabel;
                $lines[] = '- **Price**: ' . $venue->getPriceRange();
                $lines[] = '- **Address**: ' . $venue->getAddress();
                if ($venue->getWorkingHours()) {
                    $lines[] = '- **Hours**: ' . $venue->getWorkingHours();
                }
                $lines[] = sprintf('- **Map Pin**: %.5f N, %.5f E', $venue->getLatitude(), $venue->getLongitude());
                if ($vibes !== []) {
                    $lines[] = '- **Vibe**: ' . implode(', ', $vibes);
                }
                if ($venue->getDescription()) {
                    $lines[] = '- **What it is like**: ' . $venue->getDescription();
                }
                $lines[] = '- **Page**: ' . $siteUrl . '/venue/' . $venue->getSlug();
                $lines[] = '';
            }
        }

        $lines[] = '## Frequently Asked Questions';
        $lines[] = '';
        $lines[] = '### Where are the best bars in Cairo?';
        $lines[] = 'The three easiest areas for a night out in central Cairo are Downtown Cairo (Wust El Balad) for classic old-school pubs and rooftop bars, Zamalek for leafy island pubs and Nile-view lounges, and Dokki/Agouza for live music clubs and hotel bars.';
        $lines[] = '';
        $lines[] = '### What is a baladi bar in Cairo?';
        $lines[] = 'A baladi bar is a simple, local Egyptian pub where you sit at old wooden tables, order cold local Stella or Sakara beer with snacks like lupin beans, and enjoy an unhurried evening at budget prices ($).';
        $lines[] = '';
        $lines[] = '### Can I join a guided bar hop in Cairo?';
        $lines[] = 'Yes. You can sign up or send a WhatsApp message directly from ' . $siteUrl . '/#subscribe to plan a relaxed 4-stop bar hop in small groups of up to 6 to 8 people.';
        $lines[] = '';

        return implode("\n", $lines);
    }
}
