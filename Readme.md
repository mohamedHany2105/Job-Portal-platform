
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
npm run db:seed
npm run start:dev
# we use postgres on pgadmin


# the recuriter credentials is:
email:recruiter@launchboard.dev
Password:LaunchboardDemo26!

## automatically Front end will be linked with the backed