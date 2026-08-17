<?php

namespace Database\Seeders;

use App\Models\Department;
use Illuminate\Database\Seeder;

class DepartmentSeeder extends Seeder
{
    public function run(): void
    {
        $departments = [
            ['name' => 'IT', 'slug' => 'it', 'description' => 'Information Technology department'],
            ['name' => 'Engineering', 'slug' => 'engineering', 'description' => 'Engineering department'],
            ['name' => 'Business Development', 'slug' => 'business-development', 'description' => 'Business Development department'],
            ['name' => 'Finance', 'slug' => 'finance', 'description' => 'Finance department'],
            ['name' => 'HR', 'slug' => 'hr', 'description' => 'Human Resources department'],
            ['name' => 'Operations', 'slug' => 'operations', 'description' => 'Operations department'],
            ['name' => 'Maintenance', 'slug' => 'maintenance', 'description' => 'Maintenance department'],
        ];

        foreach ($departments as $department) {
            Department::updateOrCreate(['slug' => $department['slug']], $department);
        }
    }
}
