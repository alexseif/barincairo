<?php

declare(strict_types=1);

namespace App\Command;

use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;

#[AsCommand(
    name: 'app:export-openapi',
    description: 'Outputs OpenAPI 3.1 JSON schema for frontend contract validation.'
)]
class ExportOpenApiCommand extends Command
{
    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $spec = [
            'openapi' => '3.1.0',
            'info' => [
                'title' => 'barincairo.com Symfony API',
                'version' => '2.0.0',
                'description' => 'Simple map API for bars in Downtown Cairo, Zamalek, and Dokki.',
            ],
            'paths' => [
                '/api/v1/health' => [
                    'get' => ['summary' => 'Health check', 'responses' => ['200' => ['description' => 'OK']]],
                ],
                '/api/v1/venues' => [
                    'get' => [
                        'summary' => 'List active Cairo bars for the map',
                        'parameters' => [
                            ['name' => 'area', 'in' => 'query', 'schema' => ['type' => 'string', 'enum' => ['downtown', 'zamalek', 'dokki']]],
                            ['name' => 'category', 'in' => 'query', 'schema' => ['type' => 'string']],
                            ['name' => 'price_range', 'in' => 'query', 'schema' => ['type' => 'string']],
                            ['name' => 'vibe', 'in' => 'query', 'schema' => ['type' => 'string']],
                            ['name' => 'q', 'in' => 'query', 'schema' => ['type' => 'string']],
                        ],
                        'responses' => ['200' => ['description' => 'GeoJSON FeatureCollection']],
                    ],
                ],
                '/api/v1/venues/{slug}' => [
                    'get' => [
                        'summary' => 'Get one Cairo bar by slug',
                        'parameters' => [['name' => 'slug', 'in' => 'path', 'required' => true, 'schema' => ['type' => 'string']]],
                        'responses' => ['200' => ['description' => 'GeoJSON Feature'], '404' => ['description' => 'Not found']],
                    ],
                ],
                '/api/v1/categories' => [
                    'get' => ['summary' => 'List bar types', 'responses' => ['200' => ['description' => 'Category list']]],
                ],
                '/api/v1/vibes' => [
                    'get' => ['summary' => 'List vibe tags', 'responses' => ['200' => ['description' => 'Vibe list']]],
                ],
                '/api/v1/subscribers' => [
                    'post' => ['summary' => 'Subscribe or request a bar hop', 'responses' => ['201' => ['description' => 'Saved']]],
                ],
            ],
            'components' => [
                'schemas' => [
                    'VenueProperties' => [
                        'type' => 'object',
                        'required' => ['id', 'slug', 'name', 'area', 'area_name', 'address', 'price_range', 'category_slug', 'category_name', 'vibes'],
                        'properties' => [
                            'id' => ['type' => 'integer'],
                            'slug' => ['type' => 'string'],
                            'name' => ['type' => 'string'],
                            'name_ar' => ['type' => ['string', 'null']],
                            'area' => ['type' => 'string'],
                            'area_name' => ['type' => 'string'],
                            'description' => ['type' => ['string', 'null']],
                            'address' => ['type' => 'string'],
                            'working_hours' => ['type' => ['string', 'null']],
                            'price_range' => ['type' => 'string'],
                            'vibe_description' => ['type' => ['string', 'null']],
                            'photo_url' => ['type' => ['string', 'null']],
                            'google_maps_url' => ['type' => ['string', 'null']],
                            'phone' => ['type' => ['string', 'null']],
                            'instagram_url' => ['type' => ['string', 'null']],
                            'category_slug' => ['type' => 'string'],
                            'category_name' => ['type' => 'string'],
                            'vibes' => ['type' => 'array', 'items' => ['type' => 'string']],
                        ],
                    ],
                ],
            ],
        ];

        $output->writeln((string) json_encode($spec, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));

        return Command::SUCCESS;
    }
}
