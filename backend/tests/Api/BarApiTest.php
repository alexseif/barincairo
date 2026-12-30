<?php

declare(strict_types=1);

namespace App\Tests\Api;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class BarApiTest extends WebTestCase
{
    public function testHealthEndpoint(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/v1/health');

        self::assertResponseIsSuccessful();
        $data = json_decode((string) $client->getResponse()->getContent(), true);
        self::assertSame('ok', $data['status']);
        self::assertSame('barincairo-symfony', $data['service']);
    }

    public function testVenuesGeoJsonEndpointAndFilters(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/v1/venues');

        self::assertResponseIsSuccessful();
        $data = json_decode((string) $client->getResponse()->getContent(), true);
        self::assertSame('FeatureCollection', $data['type']);
        self::assertIsArray($data['features']);
        self::assertGreaterThanOrEqual(25, count($data['features']));

        $first = $data['features'][0];
        self::assertSame('Feature', $first['type']);
        self::assertSame('Point', $first['geometry']['type']);
        self::assertCount(2, $first['geometry']['coordinates']);
        self::assertArrayHasKey('slug', $first['properties']);
        self::assertArrayHasKey('area', $first['properties']);
        self::assertArrayHasKey('area_name', $first['properties']);

        // Filter by area: downtown, zamalek, dokki
        foreach (['downtown', 'zamalek', 'dokki'] as $area) {
            $client->request('GET', '/api/v1/venues?area=' . $area);
            self::assertResponseIsSuccessful();
            $areaData = json_decode((string) $client->getResponse()->getContent(), true);
            self::assertNotEmpty($areaData['features'], "Expected bars in area: {$area}");
            foreach ($areaData['features'] as $feature) {
                self::assertSame($area, $feature['properties']['area']);
            }
        }

        // Single venue detail
        $slug = $first['properties']['slug'];
        $client->request('GET', '/api/v1/venues/' . $slug);
        self::assertResponseIsSuccessful();
        $detail = json_decode((string) $client->getResponse()->getContent(), true);
        self::assertSame($slug, $detail['properties']['slug']);

        // Missing venue returns 404
        $client->request('GET', '/api/v1/venues/non-existent-bar-slug');
        self::assertResponseStatusCodeSame(404);
    }

    public function testCategoriesAndVibesEndpoints(): void
    {
        $client = static::createClient();

        $client->request('GET', '/api/v1/categories');
        self::assertResponseIsSuccessful();
        $categories = json_decode((string) $client->getResponse()->getContent(), true);
        self::assertNotEmpty($categories);

        $client->request('GET', '/api/v1/vibes');
        self::assertResponseIsSuccessful();
        $vibes = json_decode((string) $client->getResponse()->getContent(), true);
        self::assertNotEmpty($vibes);
    }

    public function testSubscriberAndBarHopRequestValidationAndPersistence(): void
    {
        $client = static::createClient();

        // Reject missing contact
        $client->request(
            'POST',
            '/api/v1/subscribers',
            [],
            [],
            ['CONTENT_TYPE' => 'application/json'],
            json_encode(['name' => 'No Contact'])
        );
        self::assertResponseStatusCodeSame(422);

        // Accept valid bar hop inquiry
        $uniqueEmail = 'barhop-' . bin2hex(random_bytes(4)) . '@example.com';
        $uniquePhone = '+20100' . random_int(1000000, 9999999);
        $client->request(
            'POST',
            '/api/v1/subscribers',
            [],
            [],
            ['CONTENT_TYPE' => 'application/json'],
            json_encode([
                'name' => 'Samir',
                'email' => $uniqueEmail,
                'whatsapp_number' => $uniquePhone,
                'bar_hop_interest' => true,
                'preferred_area' => 'downtown',
                'group_size' => '4-6',
                'message' => 'Looking for classic pubs on Thursday night!',
                'source' => 'phpunit_test',
            ])
        );
        self::assertResponseStatusCodeSame(201);
        $saved = json_decode((string) $client->getResponse()->getContent(), true);
        self::assertSame($uniqueEmail, $saved['email']);
        self::assertTrue($saved['bar_hop_interest']);
        self::assertSame('downtown', $saved['preferred_area']);
    }

    public function testAdminRequiresAuthentication(): void
    {
        $client = static::createClient();
        $client->request('GET', '/admin');
        self::assertResponseRedirects('/admin/login');
    }

    public function testSeoEndpointsReturnValidContent(): void
    {
        $client = static::createClient();

        $client->request('GET', '/sitemap.xml');
        self::assertResponseIsSuccessful();
        self::assertStringContainsString('<urlset', (string) $client->getResponse()->getContent());

        $client->request('GET', '/llms.txt');
        self::assertResponseIsSuccessful();
        self::assertStringContainsString('Downtown Cairo', (string) $client->getResponse()->getContent());
        self::assertStringContainsString('Zamalek', (string) $client->getResponse()->getContent());
        self::assertStringContainsString('Dokki', (string) $client->getResponse()->getContent());
    }
}
