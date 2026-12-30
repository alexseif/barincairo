<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Venue;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/** @extends ServiceEntityRepository<Venue> */
class VenueRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Venue::class);
    }

    /**
     * @param array{
     *     area?: string|null,
     *     category?: string|null,
     *     price_range?: string|null,
     *     vibe?: string|null,
     *     bbox?: array{0: float, 1: float, 2: float, 3: float}|null,
     *     q?: string|null
     * } $filters
     * @return list<Venue>
     */
    public function findActiveFiltered(array $filters = []): array
    {
        $qb = $this->createQueryBuilder('v')
            ->innerJoin('v.category', 'c')
            ->addSelect('c')
            ->leftJoin('v.vibes', 'vt')
            ->addSelect('vt')
            ->where('v.isActive = :active')
            ->setParameter('active', true)
            ->orderBy('v.id', 'ASC');

        if (!empty($filters['area'])) {
            $qb->andWhere('v.area = :area')
                ->setParameter('area', strtolower(trim($filters['area'])));
        }

        if (!empty($filters['category'])) {
            $qb->andWhere('c.slug = :category')
                ->setParameter('category', trim($filters['category']));
        }

        if (!empty($filters['price_range'])) {
            $qb->andWhere('v.priceRange = :priceRange')
                ->setParameter('priceRange', trim($filters['price_range']));
        }

        if (!empty($filters['vibe'])) {
            $qb->andWhere('EXISTS (
                SELECT 1 FROM App\Entity\Venue v2
                JOIN v2.vibes vt2
                WHERE v2.id = v.id AND vt2.slug = :vibeSlug
            )')
                ->setParameter('vibeSlug', trim($filters['vibe']));
        }

        if (!empty($filters['bbox'])) {
            [$minLng, $minLat, $maxLng, $maxLat] = $filters['bbox'];
            $qb->andWhere('v.longitude BETWEEN :minLng AND :maxLng')
                ->andWhere('v.latitude BETWEEN :minLat AND :maxLat')
                ->setParameter('minLng', $minLng)
                ->setParameter('maxLng', $maxLng)
                ->setParameter('minLat', $minLat)
                ->setParameter('maxLat', $maxLat);
        }

        if (!empty($filters['q'])) {
            $term = '%' . mb_strtolower(trim($filters['q'])) . '%';
            $qb->andWhere('LOWER(v.name) LIKE :term OR LOWER(v.address) LIKE :term OR LOWER(v.description) LIKE :term')
                ->setParameter('term', $term);
        }

        return $qb->getQuery()->getResult();
    }

    public function findActiveBySlug(string $slug): ?Venue
    {
        return $this->createQueryBuilder('v')
            ->innerJoin('v.category', 'c')
            ->addSelect('c')
            ->leftJoin('v.vibes', 'vt')
            ->addSelect('vt')
            ->where('v.slug = :slug')
            ->andWhere('v.isActive = :active')
            ->setParameter('slug', $slug)
            ->setParameter('active', true)
            ->getQuery()
            ->getOneOrNullResult();
    }
}
