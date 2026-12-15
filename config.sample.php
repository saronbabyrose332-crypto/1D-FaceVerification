<?php
// Copy to config.php on the server. Never commit the real config.php or database password.
return [
 'db'=>['host'=>'sql303.infinityfree.com','name'=>'if0_43481356_faceverification','user'=>'if0_43481356','pass'=>'PUT_YOUR_INFINITYFREE_MYSQL_PASSWORD_HERE','charset'=>'utf8mb4'],
 'setup_key'=>'REPLACE_WITH_A_LONG_RANDOM_ONE_TIME_KEY',
 // Enter verified Mamburao Campus coordinates. Geofencing stays disabled until configured.
 'campus'=>['latitude'=>null,'longitude'=>null,'radius_meters'=>250],
];