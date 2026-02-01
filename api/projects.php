<?php
header('Content-Type: application/json; charset=utf-8');

$projects = [
  [
    "name" => "API To-Do List (Producción)",
    "client" => "devzamora tech",
    "status" => "En producción",
    "summary" => "API en PHP puro para autenticación, tareas, recordatorios, proyectos y control por usuario.",
    "stack" => ["PHP puro", "MySQL/MariaDB", "REST API", "JWT"],
    "url" => "https://devzamora.com/todo/public",
    "image" => "assets/img/projects/todo_api.png"
  ],
  [
    "name" => "App Android To-Do List (Producción)",
    "client" => "devzamora tech",
    "status" => "En producción",
    "summary" => "Aplicación Flutter conectada a la API: productividad, tareas, proyectos, recordatorios y experiencia moderna.",
    "stack" => ["Flutter", "Dart", "Android", "API"],
    "url" => null,
    "image" => "assets/img/projects/todo_flutter.png"
  ],
  [
    "name" => "Software para Óptica (Admin, Caja e Inventario)",
    "client" => "Óptica / Retail",
    "status" => "En desarrollo",
    "summary" => "Sistema web para administración completa: caja, inventario, recibos, almacén, compras, ventas y gastos.",
    "stack" => ["PHP puro", "AdminLTE", "HTML", "CSS", "JS", "AJAX", "MySQL/MariaDB"],
    "url" => null,
    "image" => "assets/img/projects/optica_admin.png"
  ],
];

echo json_encode([
  "ok" => true,
  "projects" => $projects
], JSON_UNESCAPED_UNICODE);
