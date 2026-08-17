<?php

namespace App\Http\Controllers\Api;

use OpenApi\Attributes\Components;
use OpenApi\Attributes\Info;
use OpenApi\Attributes\OpenApi as OpenApiAttribute;
use OpenApi\Attributes\SecurityScheme;
use OpenApi\Attributes\Server;

#[
    OpenApiAttribute(
        info: new Info(
            title: "Helpdesk API",
            version: "1.0.0",
            description: "Helpdesk Ticket Management System API"
        ),
        servers: [new Server(url: "/api")],
        components: new Components(
            securitySchemes: [
                new SecurityScheme(
                    securityScheme: "sanctum",
                    type: "apiKey",
                    name: "Authorization",
                    in: "header",
                    description: "Enter token in format (Bearer <token>)"
                )
            ]
        )
    )
]
class OpenApi
{
}