<?php

namespace Database\Seeders;

use App\Models\SlaConfiguration;
use Illuminate\Database\Seeder;

class SlaConfigurationSeeder extends Seeder
{
    public function run(): void
    {
        $configs = [
            [
                'priority' => 'LOW',
                'response_hours' => 72,
                'resolution_hours' => 168,
                'is_business_hours' => true,
            ],
            [
                'priority' => 'MEDIUM',
                'response_hours' => 48,
                'resolution_hours' => 96,
                'is_business_hours' => true,
            ],
            [
                'priority' => 'HIGH',
                'response_hours' => 4,
                'resolution_hours' => 8,
                'is_business_hours' => true,
            ],
            [
                'priority' => 'CRITICAL',
                'response_hours' => 1,
                'resolution_hours' => 2,
                'is_business_hours' => true,
            ],
        ];

        foreach ($configs as $config) {
            SlaConfiguration::updateOrCreate(['priority' => $config['priority']], $config);
        }
    }
}
