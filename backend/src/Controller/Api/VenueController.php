<?php

declare(strict_types=1);

namespace App\Controller\Api;

use App\Repository\CategoryRepository;
use App\Repository\VenueRepository;
use App\Repository\VibeTagRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/v1')]
class VenueController extends AbstractController
{
    #[Route('/health', name: 'api_health', methods: ['GET'])]
    public function health(): JsonResponse
    {
        return $this->json([
            'status' => 'ok',
            'service' => 'barincairo-symfony',
        ]);
    }

    #[Route('/categories', name: 'api_categories_list', methods: ['GET'])]
    public function categories(CategoryRepository $categoryRepository): JsonResponse
    {
        $items = array_map(
            static fn ($cat): array => [
                'id' => $cat->getId(),
                'slug' => $cat->getSlug(),
                'name' => $cat->getName(),
            ],
            $categoryRepository->findAllOrdered()
        );

        $response = $this->json($items);
        $response->headers->set('Cache-Control', 'public, max-age=3600, s-maxage=3600');

        return $response;
    }

    #[Route('/vibes', name: 'api_vibes_list', methods: ['GET'])]
    public function vibes(VibeTagRepository $vibeTagRepository): JsonResponse
    {
        $items = array_map(
            static fn ($vibe): array => [
                'id' => $vibe->getId(),
                'slug' => $vibe->getSlug(),
                'name' => $vibe->getName(),
            ],
            $vibeTagRepository->findAllOrdered()
        );

        $response = $this->json($items);
        $response->headers->set('Cache-Control', 'public, max-age=3600, s-maxage=3600');

        return $response;
    }

    #[Route('/venues', name: 'api_venues_list', methods: ['GET'])]
    public function list(Request $request, VenueRepository $venueRepository): JsonResponse
    {
        $bbox = null;
        $bboxParam = $request->query->get('bbox');
        if ($bboxParam !== null && $bboxParam !== '') {
            $parts = array_map('trim', explode(',', $bboxParam));
            if (count($parts) !== 4 || !is_numeric($parts[0]) || !is_numeric($parts[1]) || !is_numeric($parts[2]) || !is_numeric($parts[3])) {
                return $this->json(
                    ['detail' => 'Invalid map bounds. Expected min_lng,min_lat,max_lng,max_lat.'],
                    Response::HTTP_BAD_REQUEST
                );
            }
            $bbox = [(float) $parts[0], (float) $parts[1], (float) $parts[2], (float) $parts[3]];
        }

        $venues = $venueRepository->findActiveFiltered([
            'area' => $request->query->get('area'),
            'category' => $request->query->get('category'),
            'price_range' => $request->query->get('price_range'),
            'vibe' => $request->query->get('vibe'),
            'bbox' => $bbox,
            'q' => $request->query->get('q'),
        ]);

        $features = array_map(
            static fn ($venue): array => $venue->toGeoJsonFeature(),
            $venues
        );

        $response = $this->json([
            'type' => 'FeatureCollection',
            'features' => $features,
        ]);
        $response->headers->set('Cache-Control', 'public, max-age=300, s-maxage=300');

        return $response;
    }

    #[Route('/venues/{slug}', name: 'api_venues_detail', methods: ['GET'])]
    public function detail(string $slug, VenueRepository $venueRepository): JsonResponse
    {
        $venue = $venueRepository->findActiveBySlug($slug);
        if ($venue === null) {
            return $this->json(['detail' => 'Bar not found'], Response::HTTP_NOT_FOUND);
        }

        $response = $this->json($venue->toGeoJsonFeature());
        $response->headers->set('Cache-Control', 'public, max-age=300, s-maxage=300');

        return $response;
    }
}
