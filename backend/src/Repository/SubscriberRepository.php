<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\Subscriber;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/** @extends ServiceEntityRepository<Subscriber> */
class SubscriberRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Subscriber::class);
    }

    public function findByContact(?string $email, ?string $whatsapp): ?Subscriber
    {
        if ($email !== null && $email !== '') {
            $existing = $this->findOneBy(['email' => $email]);
            if ($existing !== null) {
                return $existing;
            }
        }

        if ($whatsapp !== null && $whatsapp !== '') {
            return $this->findOneBy(['whatsappNumber' => $whatsapp]);
        }

        return null;
    }
}
