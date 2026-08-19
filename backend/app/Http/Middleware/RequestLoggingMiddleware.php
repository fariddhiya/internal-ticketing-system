<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class RequestLoggingMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $startTime = microtime(true);

        $method = $request->method();
        $url = $request->fullUrl();
        $ip = $request->ip();
        $userId = $request->user()?->id ?? 'guest';

        $headers = $request->headers->all();
        unset($headers['cookie']);
        unset($headers['authorization']);
        $sanitizedHeaders = [];
        foreach ($headers as $key => $value) {
            $sanitizedHeaders[$key] = is_array($value) ? implode(', ', $value) : $value;
        }

        $payload = null;
        if ($request->isMethod('POST') || $request->isMethod('PUT') || $request->isMethod('PATCH')) {
            $payload = $request->except(['password', 'password_confirmation', 'current_password']);
            if (empty($payload)) {
                $payload = null;
            }
        }

        Log::info('>>> Incoming Request', [
            'method' => $method,
            'url' => $url,
            'ip' => $ip,
            'user_id' => $userId,
            'headers' => $sanitizedHeaders,
            'payload' => $payload,
        ]);

        $response = $next($request);

        $duration = round((microtime(true) - $startTime) * 1000, 2);

        Log::info('<<< Response', [
            'method' => $method,
            'url' => $url,
            'status' => $response->getStatusCode(),
            'duration_ms' => $duration,
            'user_id' => $userId,
        ]);

        return $response;
    }
}
