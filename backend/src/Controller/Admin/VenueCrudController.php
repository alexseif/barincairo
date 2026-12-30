<?php

declare(strict_types=1);

namespace App\Controller\Admin;

use App\Entity\Venue;
use EasyCorp\Bundle\EasyAdminBundle\Config\Crud;
use EasyCorp\Bundle\EasyAdminBundle\Config\Filters;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractCrudController;
use EasyCorp\Bundle\EasyAdminBundle\Field\AssociationField;
use EasyCorp\Bundle\EasyAdminBundle\Field\BooleanField;
use EasyCorp\Bundle\EasyAdminBundle\Field\ChoiceField;
use EasyCorp\Bundle\EasyAdminBundle\Field\IdField;
use EasyCorp\Bundle\EasyAdminBundle\Field\NumberField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextareaField;
use EasyCorp\Bundle\EasyAdminBundle\Field\TextField;
use EasyCorp\Bundle\EasyAdminBundle\Field\UrlField;
use EasyCorp\Bundle\EasyAdminBundle\Filter\ChoiceFilter;

class VenueCrudController extends AbstractCrudController
{
    public static function getEntityFqcn(): string
    {
        return Venue::class;
    }

    public function configureCrud(Crud $crud): Crud
    {
        return $crud
            ->setEntityLabelInSingular('Bar')
            ->setEntityLabelInPlural('Cairo Bars')
            ->setSearchFields(['name', 'nameAr', 'slug', 'address', 'area', 'description'])
            ->setDefaultSort(['area' => 'ASC', 'name' => 'ASC']);
    }

    public function configureFilters(Filters $filters): Filters
    {
        return $filters
            ->add(ChoiceFilter::new('area')->setChoices([
                'Downtown Cairo' => 'downtown',
                'Zamalek' => 'zamalek',
                'Dokki' => 'dokki',
            ]))
            ->add(ChoiceFilter::new('priceRange')->setChoices([
                '$' => '$',
                '$$' => '$$',
                '$$$' => '$$$',
            ]))
            ->add('category')
            ->add('isActive');
    }

    public function configureFields(string $pageName): iterable
    {
        yield IdField::new('id')->hideOnForm();
        yield TextField::new('name', 'Bar Name');
        yield TextField::new('nameAr', 'Arabic Name')->hideOnIndex();
        yield TextField::new('slug', 'URL Slug');
        yield ChoiceField::new('area', 'Neighborhood')->setChoices([
            'Downtown Cairo' => 'downtown',
            'Zamalek' => 'zamalek',
            'Dokki' => 'dokki',
        ]);
        yield AssociationField::new('category', 'Type');
        yield ChoiceField::new('priceRange', 'Price')->setChoices([
            '$ Budget' => '$',
            '$$ Mid-range' => '$$',
            '$$$ Upscale' => '$$$',
        ]);
        yield TextField::new('address', 'Street Address');
        yield TextField::new('workingHours', 'Opening Hours')->hideOnIndex();
        yield NumberField::new('latitude', 'Latitude')->setNumDecimals(6)->hideOnIndex();
        yield NumberField::new('longitude', 'Longitude')->setNumDecimals(6)->hideOnIndex();
        yield TextField::new('vibeDescription', 'Short Vibe Line')->hideOnIndex();
        yield AssociationField::new('vibes', 'Vibe Tags')->hideOnIndex();
        yield TextareaField::new('description', 'Plain-English Description')->hideOnIndex();
        yield UrlField::new('photoUrl', 'Photo URL')->hideOnIndex();
        yield UrlField::new('googleMapsUrl', 'Google Maps Link')->hideOnIndex();
        yield TextField::new('phone', 'Phone')->hideOnIndex();
        yield UrlField::new('instagramUrl', 'Instagram')->hideOnIndex();
        yield BooleanField::new('isActive', 'Live on Map');
    }
}
