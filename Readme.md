
## to run the client
cd client 
npm install
npm run dev

# the ip will appear in the terminal

## to run the server
npm install
copy .env.example .env
# set DATABASE_URL in .env to your PostgreSQL username, password, host, port, and database
npm run db:setup
npm run db:migrate:recruiter-team
npm run db:seed
npm run start:dev
# we use postgres on pgadmin

# The recruiter-team migration is required before using the recruiter desk additions.
# Primary recruiters can create one-time invite links and share them directly;
# this project does not currently have an email-delivery service configured.


# the recuriter credentials is:
email:recruiter@launchboard.dev
Password:LaunchboardDemo26!

## automatically Front end will be linked with the backed