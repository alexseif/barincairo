<?php

declare(strict_types=1);

namespace App\Controller\Api;

use App\Entity\Subscriber;
use App\Repository\SubscriberRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\RateLimiter\RateLimiterFactory;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/v1')]
class SubscriberController extends AbstractController
{
    #[Route('/subscribers', name: 'api_subscribers_create', methods: ['POST'])]
    public function create(
        Request $request,
        SubscriberRepository $subscriberRepository,
        EntityManagerInterface $entityManager,
        RateLimiterFactory $subscriberSubmitLimiter,
    ): JsonResponse {
        $limiter = $subscriberSubmitLimiter->create($request->getClientIp() ?? 'anonymous');
        if (!$limiter->consume(1)->isAccepted()) {
            return $this->json(
                ['detail' => 'Too many requests. Please wait a minute and try again.'],
                Response::HTTP_TOO_MANY_REQUESTS
            );
        }

        $payload = json_decode($request->getContent(), true);
        if (!is_array($payload)) {
            return $this->json(['detail' => 'Invalid JSON body.'], Response::HTTP_BAD_REQUEST);
        }

        $name = isset($payload['name']) ? trim((string) $payload['name']) : null;
        $whatsapp = isset($payload['whatsapp_number']) ? trim((string) $payload['whatsapp_number']) : null;
        $email = isset($payload['email']) ? mb_strtolower(trim((string) $payload['email'])) : null;
        $message = isset($payload['message']) ? trim((string) $payload['message']) : null;
        $preferredArea = isset($payload['preferred_area']) ? trim((string) $payload['preferred_area']) : null;
        $groupSize = isset($payload['group_size']) ? trim((string) $payload['group_size']) : null;
        $barHopInterest = (bool) ($payload['bar_hop_interest'] ?? false);
        $source = isset($payload['source']) ? trim((string) $payload['source']) : 'website';

        $name = ($name !== null && $name !== '') ? mb_substr($name, 0, 100) : null;
        $whatsapp = ($whatsapp !== null && $whatsapp !== '') ? mb_substr($whatsapp, 0, 30) : null;
        $email = ($email !== null && $email !== '') ? mb_substr($email, 0, 255) : null;
        $message = ($message !== null && $message !== '') ? mb_substr($message, 0, 1500) : null;
        $preferredArea = ($preferredArea !== null && $preferredArea !== '') ? mb_substr($preferredArea, 0, 60) : null;
        $groupSize = ($groupSize !== null && $groupSize !== '') ? mb_substr($groupSize, 0, 40) : null;
        $source = ($source !== null && $source !== '') ? mb_substr($source, 0, 60) : 'website';

        if ($whatsapp === null && $email === null) {
            return $this->json(
                ['detail' => 'Please enter a WhatsApp number or an email address.'],
                Response::HTTP_UNPROCESSABLE_ENTITY
            );
        }

        if ($whatsapp !== null && mb_strlen(preg_replace('/\D+/', '', $whatsapp) ?? '') < 8) {
            return $this->json(
                ['detail' => 'Please enter a valid WhatsApp number with at least 8 digits.'],
                Response::HTTP_UNPROCESSABLE_ENTITY
            );
        }

        if ($email !== null && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return $this->json(
                ['detail' => 'Please enter a valid email address.'],
                Response::HTTP_UNPROCESSABLE_ENTITY
            );
        }

        $subscriber = $subscriberRepository->findByContact($email, $whatsapp);
        if ($subscriber === null) {
            $subscriber = new Subscriber();
            $entityManager->persist($subscriber);
        }

        if ($name !== null) {
            $subscriber->setName($name);
        }
        if ($whatsapp !== null && $subscriber->getWhatsappNumber() === null) {
            $subscriber->setWhatsappNumber($whatsapp);
        }
        if ($email !== null && $subscriber->getEmail() === null) {
            $subscriber->setEmail($email);
        }
        if ($barHopInterest) {
            $subscriber->setBarHopInterest(true);
        }
        if ($preferredArea !== null) {
            $subscriber->setPreferredArea($preferredArea);
        }
        if ($groupSize !== null) {
            $subscriber->setGroupSize($groupSize);
        }
        if ($message !== null) {
            $subscriber->setMessage($message);
        }
        $subscriber->setSource($source);

        $entityManager->flush();

        return $this->json($subscriber->toArray(), Response::HTTP_CREATED);
    }
}
