<?php

declare(strict_types=1);

namespace App\Controller;

use App\Service\SeoFileGenerator;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

class SeoController extends AbstractController
{
    #[Route('/sitemap.xml', name: 'seo_sitemap', methods: ['GET'])]
    public function sitemap(SeoFileGenerator $generator): Response
    {
        return new Response($generator->renderSitemapXml(), Response::HTTP_OK, [
            'Content-Type' => 'application/xml; charset=utf-8',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }

    #[Route('/llms.txt', name: 'seo_llms_txt', methods: ['GET'])]
    #[Route('/llm.txt', name: 'seo_llm_txt', methods: ['GET'])]
    #[Route('/ai.txt', name: 'seo_ai_txt', methods: ['GET'])]
    public function llmsTxt(SeoFileGenerator $generator): Response
    {
        return new Response($generator->renderLlmsTxt(), Response::HTTP_OK, [
            'Content-Type' => 'text/plain; charset=utf-8',
            'Cache-Control' => 'public, max-age=3600',
        ]);
    }
}
