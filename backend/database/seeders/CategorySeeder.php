<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Hardware', 'slug' => 'hardware', 'description' => 'Hardware related issues'],
            ['name' => 'Software', 'slug' => 'software', 'description' => 'Software related issues'],
            ['name' => 'Network', 'slug' => 'network', 'description' => 'Network related issues'],
            ['name' => 'Application', 'slug' => 'application', 'description' => 'Application related issues'],
            ['name' => 'Database', 'slug' => 'database', 'description' => 'Database related issues'],
            ['name' => 'Account & Access', 'slug' => 'account-access', 'description' => 'Account and access management'],
            ['name' => 'Server', 'slug' => 'server', 'description' => 'Server related issues'],
            ['name' => 'IoT', 'slug' => 'iot', 'description' => 'Internet of Things related issues'],
            ['name' => 'Fuel Management', 'slug' => 'fuel-management', 'description' => 'Fuel management system issues'],
            ['name' => 'Monitoring System', 'slug' => 'monitoring-system', 'description' => 'Monitoring system issues'],
            ['name' => 'Other', 'slug' => 'other', 'description' => 'Other issues'],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(['slug' => $category['slug']], $category);
        }
    }
}
