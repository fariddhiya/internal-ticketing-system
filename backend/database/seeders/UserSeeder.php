<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Role;
use App\Models\Department;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $adminRole = Role::where('slug', 'admin')->first();
        $supportRole = Role::where('slug', 'support')->first();
        $technicianRole = Role::where('slug', 'technician')->first();
        $managerRole = Role::where('slug', 'manager')->first();
        $employeeRole = Role::where('slug', 'employee')->first();

        $itDept = Department::where('slug', 'it')->first();
        $engDept = Department::where('slug', 'engineering')->first();
        $bdDept = Department::where('slug', 'business-development')->first();
        $financeDept = Department::where('slug', 'finance')->first();
        $hrDept = Department::where('slug', 'hr')->first();
        $opsDept = Department::where('slug', 'operations')->first();
        $maintDept = Department::where('slug', 'maintenance')->first();

        $password = Hash::make('password');

        $users = [
            // Admin
            ['name' => 'Admin User', 'email' => 'admin@helpdesk.com', 'password' => $password, 'department_id' => $itDept->id, 'role_id' => $adminRole->id],

            // Support
            ['name' => 'Support One', 'email' => 'support1@helpdesk.com', 'password' => $password, 'department_id' => $itDept->id, 'role_id' => $supportRole->id],
            ['name' => 'Support Two', 'email' => 'support2@helpdesk.com', 'password' => $password, 'department_id' => $itDept->id, 'role_id' => $supportRole->id],

            // Technician
            ['name' => 'Tech One', 'email' => 'tech1@helpdesk.com', 'password' => $password, 'department_id' => $itDept->id, 'role_id' => $technicianRole->id],
            ['name' => 'Tech Two', 'email' => 'tech2@helpdesk.com', 'password' => $password, 'department_id' => $engDept->id, 'role_id' => $technicianRole->id],
            ['name' => 'Tech Three', 'email' => 'tech3@helpdesk.com', 'password' => $password, 'department_id' => $maintDept->id, 'role_id' => $technicianRole->id],

            // Manager
            ['name' => 'IT Manager', 'email' => 'manager_it@helpdesk.com', 'password' => $password, 'department_id' => $itDept->id, 'role_id' => $managerRole->id],
            ['name' => 'Engineering Manager', 'email' => 'manager_eng@helpdesk.com', 'password' => $password, 'department_id' => $engDept->id, 'role_id' => $managerRole->id],

            // Employee
            ['name' => 'Employee One', 'email' => 'employee1@helpdesk.com', 'password' => $password, 'department_id' => $bdDept->id, 'role_id' => $employeeRole->id],
            ['name' => 'Employee Two', 'email' => 'employee2@helpdesk.com', 'password' => $password, 'department_id' => $financeDept->id, 'role_id' => $employeeRole->id],
            ['name' => 'Employee Three', 'email' => 'employee3@helpdesk.com', 'password' => $password, 'department_id' => $hrDept->id, 'role_id' => $employeeRole->id],
            ['name' => 'Employee Four', 'email' => 'employee4@helpdesk.com', 'password' => $password, 'department_id' => $opsDept->id, 'role_id' => $employeeRole->id],
            ['name' => 'Employee Five', 'email' => 'employee5@helpdesk.com', 'password' => $password, 'department_id' => $maintDept->id, 'role_id' => $employeeRole->id],
        ];

        foreach ($users as $user) {
            User::updateOrCreate(['email' => $user['email']], $user);
        }
    }
}
