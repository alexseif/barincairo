<?php

declare(strict_types=1);

namespace App\Entity;

use App\Repository\SubscriberRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: SubscriberRepository::class)]
#[ORM\Table(name: 'subscribers')]
#[ORM\HasLifecycleCallbacks]
class Subscriber
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 100, nullable: true)]
    private ?string $name = null;

    #[ORM\Column(length: 30, unique: true, nullable: true)]
    private ?string $whatsappNumber = null;

    #[ORM\Column(length: 255, unique: true, nullable: true)]
    private ?string $email = null;

    #[ORM\Column]
    private bool $barHopInterest = false;

    #[ORM\Column(length: 60, nullable: true)]
    private ?string $preferredArea = null;

    #[ORM\Column(length: 40, nullable: true)]
    private ?string $groupSize = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $message = null;

    #[ORM\Column(length: 60, nullable: true)]
    private ?string $source = 'website';

    #[ORM\Column]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column]
    private \DateTimeImmutable $updatedAt;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
        $this->updatedAt = new \DateTimeImmutable();
    }

    #[ORM\PreUpdate]
    public function touchUpdatedAt(): void
    {
        $this->updatedAt = new \DateTimeImmutable();
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'whatsapp_number' => $this->whatsappNumber,
            'email' => $this->email,
            'bar_hop_interest' => $this->barHopInterest,
            'preferred_area' => $this->preferredArea,
            'group_size' => $this->groupSize,
            'message' => $this->message,
            'source' => $this->source,
            'created_at' => $this->createdAt->format(\DateTimeInterface::ATOM),
        ];
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getName(): ?string
    {
        return $this->name;
    }

    public function setName(?string $name): static
    {
        $this->name = $name;

        return $this;
    }

    public function getWhatsappNumber(): ?string
    {
        return $this->whatsappNumber;
    }

    public function setWhatsappNumber(?string $whatsappNumber): static
    {
        $this->whatsappNumber = $whatsappNumber;

        return $this;
    }

    public function getEmail(): ?string
    {
        return $this->email;
    }

    public function setEmail(?string $email): static
    {
        $this->email = $email;

        return $this;
    }

    public function isBarHopInterest(): bool
    {
        return $this->barHopInterest;
    }

    public function setBarHopInterest(bool $barHopInterest): static
    {
        $this->barHopInterest = $barHopInterest;

        return $this;
    }

    public function getPreferredArea(): ?string
    {
        return $this->preferredArea;
    }

    public function setPreferredArea(?string $preferredArea): static
    {
        $this->preferredArea = $preferredArea;

        return $this;
    }

    public function getGroupSize(): ?string
    {
        return $this->groupSize;
    }

    public function setGroupSize(?string $groupSize): static
    {
        $this->groupSize = $groupSize;

        return $this;
    }

    public function getMessage(): ?string
    {
        return $this->message;
    }

    public function setMessage(?string $message): static
    {
        $this->message = $message;

        return $this;
    }

    public function getSource(): ?string
    {
        return $this->source;
    }

    public function setSource(?string $source): static
    {
        $this->source = $source;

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
