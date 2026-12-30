<?php

declare(strict_types=1);

namespace App\Controller\Admin;

use App\Entity\Category;
use App\Entity\Subscriber;
use App\Entity\Venue;
use App\Entity\VibeTag;
use EasyCorp\Bundle\EasyAdminBundle\Config\Dashboard;
use EasyCorp\Bundle\EasyAdminBundle\Config\MenuItem;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractDashboardController;
use EasyCorp\Bundle\EasyAdminBundle\Router\AdminUrlGenerator;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

class DashboardController extends AbstractDashboardController
{
    #[Route('/admin', name: 'admin')]
    public function index(): Response
    {
        $url = $this->container->get(AdminUrlGenerator::class)
            ->setController(VenueCrudController::class)
            ->generateUrl();

        return $this->redirect($url);
    }

    public function configureDashboard(): Dashboard
    {
        return Dashboard::new()
            ->setTitle('barincairo.com Admin')
            ->renderContentMaximized();
    }

    public function configureMenuItems(): iterable
    {
        yield MenuItem::linkToCrud('Bars & Spots', 'fa fa-martini-glass', Venue::class);
        yield MenuItem::linkToCrud('Subscribers & Bar Hops', 'fa fa-users', Subscriber::class);
        yield MenuItem::section('Tags & Types');
        yield MenuItem::linkToCrud('Bar Types', 'fa fa-list', Category::class);
        yield MenuItem::linkToCrud('Vibes', 'fa fa-tags', VibeTag::class);
        yield MenuItem::section('Quick Links');
        yield MenuItem::linkToUrl('View Live Map API', 'fa fa-map', '/api/v1/venues');
        yield MenuItem::linkToLogout('Sign Out', 'fa fa-sign-out-alt');
    }
}
