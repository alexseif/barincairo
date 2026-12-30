<?php

declare(strict_types=1);

namespace App\Command;

use App\Service\SeoFileGenerator;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(
    name: 'app:generate-seo-files',
    description: 'Generates public/sitemap.xml, public/llms.txt, public/llm.txt, and public/ai.txt from live bar data.'
)]
class GenerateSeoFilesCommand extends Command
{
    public function __construct(
        private readonly SeoFileGenerator $seoFileGenerator,
        private readonly string $projectDir,
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $publicDir = dirname($this->projectDir) . '/public';
        if (!is_dir($publicDir)) {
            mkdir($publicDir, 0775, true);
        }

        $sitemap = $this->seoFileGenerator->renderSitemapXml();
        $llms = $this->seoFileGenerator->renderLlmsTxt();

        file_put_contents($publicDir . '/sitemap.xml', $sitemap);
        file_put_contents($publicDir . '/llms.txt', $llms);
        file_put_contents($publicDir . '/llm.txt', $llms);
        file_put_contents($publicDir . '/ai.txt', $llms);

        $io->success('Updated sitemap.xml, llms.txt, llm.txt, and ai.txt in ' . $publicDir);

        return Command::SUCCESS;
    }
}
