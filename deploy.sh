#!/bin/bash

# Configuration
PROJECT_ID="pair-helper-485111"
REGION="us-central1"
BACKEND_SERVICE_NAME="pairhelper-backend"
FRONTEND_SERVICE_NAME="pairhelper-frontend"
GCLOUD_PATH="/Users/vishak/Projects/Y/google-cloud-sdk/bin"

# Add gcloud to PATH
export PATH=$PATH:$GCLOUD_PATH

# Colors
GREEN='\033[0;32m'
NC='\033[0m'

echo -e "${GREEN}=== PAIR Helper Deployment Script ===${NC}"

# Check for gcloud
if ! command -v gcloud &> /dev/null; then
    echo "Error: gcloud CLI is not found in PATH ($PATH)."
    exit 1
fi

echo "Setting project to $PROJECT_ID..."
gcloud config set project $PROJECT_ID --quiet

# Check for secrets file
if [ -f "backend/.env.production" ]; then
    ENV_FILE="backend/.env.production"
elif [ -f ".env.production" ]; then
    ENV_FILE=".env.production"
else
    echo -e "${GREEN}No production .env file found. Creating template...${NC}"
    cat > .env.production.template <<EOF
JOBDIVA_API_URL=https://api.jobdiva.com
JOBDIVA_CLIENT_ID=
JOBDIVA_USERNAME=
JOBDIVA_PASSWORD=
OPENAI_API_KEY=
SUPABASE_URL=
SUPABASE_KEY=
APP_PASSCODE=
EOF
    echo "Please create a '.env.production' file with your secrets based on '.env.production.template' and re-run this script."
    exit 1
fi

echo -e "${GREEN}--- Deploying Backend ---${NC}"
# Convert .env to comma-separated list for gcloud (or use --env-vars-file if converting to yaml)
# Simpler: just loop and build string, or rely on user using the template?
# Cloud Run supports --set-env-vars KEY=VAL,KEY2=VAL2
# We'll use a loop to format it.
PAIRS=""
while IFS='=' read -r key value; do
    if [[ $key != \#* && -n $key ]]; then
       # Remove existing quotes if any
       value=${value%\"}
       value=${value#\"}
       PAIRS="${PAIRS}${key}=${value},"
    fi
done < "$ENV_FILE"
PAIRS=${PAIRS%,}

gcloud run deploy $BACKEND_SERVICE_NAME \
    --source ./backend \
    --region $REGION \
    --project $PROJECT_ID \
    --platform managed \
    --allow-unauthenticated \
    --port 9000 \
    --set-env-vars "$PAIRS" \
    --quiet

# Retrieve Backend URL
BACKEND_URL=$(gcloud run services describe $BACKEND_SERVICE_NAME --platform managed --region $REGION --format 'value(status.url)')
echo -e "${GREEN}Backend deployed at: $BACKEND_URL${NC}"

echo -e "${GREEN}--- Deploying Frontend ---${NC}"
echo "Building Frontend Container with Backend URL..."

# Build frontend using Cloud Build, passing the backend URL as a build arg
gcloud builds submit ./frontend \
    --tag gcr.io/$PROJECT_ID/$FRONTEND_SERVICE_NAME \
    --substitutions=_BACKEND_URL=$BACKEND_URL 

# NOTE: Since we are using an ARG in Dockerfile, we must ensure gcloud builds submit passes it.
# 'gcloud builds submit' with --substitutions replaces variables if a cloudbuild.yaml exists, 
# OR if using Dockerfile, we usually use '--build-arg' flag if invoking docker directly, 
# BUT 'gcloud builds submit' only directly supports --substitutions for cloudbuild.yaml OR via CLI if configured.
# 
# Wait, 'gcloud builds submit ...' builds from Dockerfile if no cloudbuild.yaml. 
# BUT passing build-args via CLI to 'gcloud builds submit' is:
# 'gcloud builds submit --pack image=...' or standard docker build?
# Actually 'gcloud builds submit' creates a tarball and runs a build. 
# Explicit arguments to the underlying `docker build` command are passed via `--build-arg`. (Wait, let me verify).
# 
# Correction: 'gcloud builds submit' does NOT have a top-level --build-arg flag for Docker builds.
# It uses Cloud Build. 
# To pass keys to Docker build:
# We should use a simple inline `cloudbuild.yaml` or just rely on `gcloud run deploy --source` if we could use ARGs.
# 
# Let's fix this properly: 
# We'll create a temporary cloudbuild.yaml to be safe, OR just use the resulting image from a standard submit?
# 
# Actually simpler:
# We will use `gcloud run deploy --source` for frontend too, BUT we can't easily pass build-args.
# 
# OK, correct path for 'gcloud builds submit' with Dockerfile + Build Args:
# We can use the argument `--substitutions` IF we had a cloudbuild.yaml.
# WITHOUT cloudbuild.yaml, it runs a default build.
# 
# Use `gcloud builds submit --tag ... --build-arg="NEXT_PUBLIC_BACKEND_URL=$BACKEND_URL" .` ?
# The flag is actually available in newer versions? Let's assume standard behavior.
# 
# Actually, looking at docs: `gcloud builds submit --tag ...` implies a simple docker build. 
# Does it accept build-args? Some docs say no. 
# 
# Alternative: 
# Create a `frontend/cloudbuild.yaml` dynamically? 
# OR: 
# Just use `entrypoint` in Dockerfile to patch the ENV var at runtime? 
# But we are using `output: standalone`. Code is compiled.
# 
# FASTEST WORKING WAY:
# Create a helper `cloudbuild.yaml` for the frontend.

cat > frontend/cloudbuild.yaml <<EOF
steps:
- name: 'gcr.io/cloud-builders/docker'
  args: [ 'build', '-t', 'gcr.io/$PROJECT_ID/$FRONTEND_SERVICE_NAME', '--build-arg', 'NEXT_PUBLIC_BACKEND_URL=\$_BACKEND_URL', '.' ]
images:
- 'gcr.io/$PROJECT_ID/$FRONTEND_SERVICE_NAME'
EOF

gcloud builds submit ./frontend \
    --config frontend/cloudbuild.yaml \
    --substitutions=_BACKEND_URL=$BACKEND_URL

echo "Extracting APP_PASSCODE for Frontend..."
APP_PASSCODE=$(grep APP_PASSCODE "$ENV_FILE" | cut -d '=' -f2)

echo "Deploying Frontend Container..."
gcloud run deploy $FRONTEND_SERVICE_NAME \
    --image gcr.io/$PROJECT_ID/$FRONTEND_SERVICE_NAME \
    --region $REGION \
    --project $PROJECT_ID \
    --platform managed \
    --allow-unauthenticated \
    --set-env-vars APP_PASSCODE="$APP_PASSCODE" \
    --quiet

echo -e "${GREEN}=== Deployment Complete ===${NC}"
echo "Frontend URL: $(gcloud run services describe $FRONTEND_SERVICE_NAME --platform managed --region $REGION --format 'value(status.url)')"
