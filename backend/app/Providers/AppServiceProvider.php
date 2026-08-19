<?php

namespace App\Providers;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Redis;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        $this->logHealthChecks();
    }

    private function logHealthChecks(): void
    {
        $results = [];

        // PostgreSQL
        try {
            $start = microtime(true);
            DB::connection()->getPdo();
            $version = DB::connection()->select('SELECT version()')[0]->version ?? 'unknown';
            $duration = round((microtime(true) - $start) * 1000, 2);
            $results['postgres'] = [
                'status' => 'healthy',
                'host' => config('database.connections.pgsql.host'),
                'port' => config('database.connections.pgsql.port'),
                'database' => config('database.connections.pgsql.database'),
                'version' => $version,
                'duration_ms' => $duration,
            ];
        } catch (\Exception $e) {
            $results['postgres'] = [
                'status' => 'unhealthy',
                'error' => $e->getMessage(),
            ];
        }

        // Redis
        if (extension_loaded('redis')) {
            try {
                $start = microtime(true);
                $pong = Redis::ping();
                $info = Redis::info('server');
                $duration = round((microtime(true) - $start) * 1000, 2);
                $results['redis'] = [
                    'status' => $pong ? 'healthy' : 'unhealthy',
                    'host' => config('database.redis.default.host'),
                    'port' => config('database.redis.default.port'),
                    'version' => $info['redis_version'] ?? 'unknown',
                    'duration_ms' => $duration,
                ];
            } catch (\Exception $e) {
                $results['redis'] = [
                    'status' => 'unhealthy',
                    'error' => $e->getMessage(),
                ];
            }
        } else {
            $results['redis'] = [
                'status' => 'skipped',
                'reason' => 'redis extension not loaded',
            ];
        }

        Log::info('Health Check Results', $results);
    }
}
