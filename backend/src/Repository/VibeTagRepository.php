<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\VibeTag;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/** @extends ServiceEntityRepository<VibeTag> */
class VibeTagRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, VibeTag::class);
    }

    public function findOneBySlug(string $slug): ?VibeTag
    {
        return $this->findOneBy(['slug' => $slug]);
    }

    /** @return list<VibeTag> */
    public function findAllOrdered(): array
    {
        return $this->createQueryBuilder('v')
            ->orderBy('v.name', 'ASC')
            ->getQuery()
            ->getResult();
    }
}
