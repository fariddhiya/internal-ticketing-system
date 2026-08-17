<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['name' => 'Admin', 'slug' => 'admin', 'description' => 'System administrator with full access'],
            ['name' => 'Support', 'slug' => 'support', 'description' => 'Helpdesk support staff'],
            ['name' => 'Technician', 'slug' => 'technician', 'description' => 'Technical support staff'],
            ['name' => 'Manager', 'slug' => 'manager', 'description' => 'Department manager'],
            ['name' => 'Employee', 'slug' => 'employee', 'description' => 'Regular employee'],
        ];

        foreach ($roles as $role) {
            Role::updateOrCreate(['slug' => $role['slug']], $role);
        }
    }
}
