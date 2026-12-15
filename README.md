# OMSU Student Safety & Access Control

PHP/MySQL prototype for student access and attendance. Includes role-based student, parent/guardian, teacher and administrator views; student registration; password hashing; face descriptor enrollment/matching; GPS geofence validation; attendance records; guardian links; and account administration.

## InfinityFree setup
1. In InfinityFree, create the MySQL database. The project is prefilled with host `sql303.infinityfree.com`, database `if0_43481356_faceverification`, and user `if0_43481356`.
2. Open phpMyAdmin and import `schema.sql`.
3. Upload the repository contents to `htdocs`, preserving the `assets` folder.
4. Copy `config.sample.php` to `config.php` on the server. Enter your database password in config.php only. Never commit that file or share the password.
5. Replace the campus latitude and longitude null values with the verified Mamburao Campus coordinates and set the approved radius. Geofencing intentionally remains disabled until configured.
6. Set a long random `setup_key` in config.php. Visit `index.php?page=setup-admin` and create the first admin. Then disable/remove the setup route and delete the setup_key from config.php.
7. Register student accounts. Students log in, enroll their face, then use verification. Admin creates parent/teacher accounts and links guardians to students.

## Pages
The app uses one router: `index.php?page=home|login|register|dashboard|enroll|verify|attendance|guardian|teacher|admin`. All navigation is generated from the user's role.

## Important limitations
- This is a classroom prototype, not a certified biometric security product. Browser-generated descriptors can be manipulated; there is no liveness detection or trusted server-side face inference. GPS can be spoofed and is not proof of physical presence.
- Face models load from the external jsDelivr CDN. Camera and geolocation need HTTPS and user permission.
- Do not use this as the only basis for real attendance or safety decisions. Obtain school approval, informed consent, privacy review, retention rules and supervised testing first.
- The exact campus coordinates were not provided, so geofencing is deliberately disabled until the school verifies and configures them.
