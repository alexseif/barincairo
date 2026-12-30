<?php

declare(strict_types=1);

namespace App\Controller\Admin;

use App\Entity\Subscriber;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Config\Filters;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\BooleanField;
use EasyCorp\Bundle\EasyAdminBundle\Field\DateTimeField;
use EasyCorp\Bundle\EasyAdminBundle\Field\IdField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextareaField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;

class SubscriberCrudController extends AbstractCrudController
{
    public static function getEntityFqcn(): string
    {
        return Subscriber::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Subscriber')
            ->setEntityLabelInPlural('Subscribers & Bar Hop Requests')
            ->setSearchFields(['name', 'email', 'whatsappNumber', 'preferredArea', 'message'])
            ->setDefaultSort(['createdAt' => 'DESC']);
    }

    public function configureFilters(Filters $filters): Filters
    {
        return $filters
            ->add('barHopInterest')
            ->add('preferredArea')
            ->add('source');
    }

    public function configureFields(string $pageName): iterable
    {
        yield IdField::new('id')->hideOnForm();
        yield TextField::new('name');
        yield TextField::new('whatsappNumber', 'WhatsApp');
        yield TextField::new('email');
        yield BooleanField::new('barHopInterest', 'Wants Bar Hop');
        yield TextField::new('preferredArea', 'Area');
        yield TextField::new('groupSize', 'Group Size');
        yield TextareaField::new('message', 'Notes')->hideOnIndex();
        yield TextField::new('source');
        yield DateTimeField::new('createdAt', 'Signed Up')->hideOnForm();
    }
}
