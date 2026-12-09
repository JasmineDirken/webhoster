# webhoster
Self-hosted web hosting platform that allows users to host and manage multiple websites from one central dashboard.
This platform acts as a small hosting provider. Users can add and deploy websites, manage their status and monitor server resources.

monitoring:
- CPU usage
- RAM
- disk
- status

automation: 
- notification when website offline
- auto restart failed website

# Building plan:
- hosting dashboard
- python API
- connect docker to API
- host websites using Nginx
- add docker compose
- create Jenkins CI/CD pipeline
- config infrastructure using Terraform and ansible
- add n8n automation
