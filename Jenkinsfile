pipeline {
  agent any
  options { timestamps(); disableConcurrentBuilds(); buildDiscarder(logRotator(numToKeepStr: '20')) }
  environment {
    AWS_DEFAULT_REGION = 'ap-south-1'
    ECR_REPOSITORY = 'netflix-app'
    IMAGE_TAG = "${BUILD_NUMBER}"
    GITOPS_REPO_SSH = 'git@github.com:YOUR_ORG/netflix-gitops.git'
    GITOPS_BRANCH = 'master'
  }
  stages {
    stage('Checkout') { steps { checkout scm } }
    stage('Install and Test') {
      steps {
        sh '''
          set -eu
          cd backend && npm install && npm test
          cd ../frontend && npm install && npm run build
        '''
      }
    }
    stage('SonarQube Analysis') {
      steps {
        withSonarQubeEnv('sonarqube-server') {
          sh 'sonar-scanner -Dsonar.projectKey=netflix-devsecops-app -Dsonar.sources=backend/src,frontend/src -Dsonar.tests=backend/test -Dsonar.test.inclusions=**/*.test.js'
        }
        timeout(time: 10, unit: 'MINUTES') { waitForQualityGate abortPipeline: true }
      }
    }
    stage('Dependency Scan') {
      steps {
        sh '''
          mkdir -p reports/dependency-check
          dependency-check.sh --project "Netflix DevSecOps" --scan backend --format HTML --format JSON --out reports/dependency-check --failOnCVSS 7
        '''
      }
    }
    stage('Filesystem Scan') {
      steps { sh 'trivy fs --exit-code 1 --severity HIGH,CRITICAL --ignore-unfixed .' }
    }
    stage('Build and Scan Image') {
      steps {
        sh '''
          set -eu
          docker build --pull -t netflix-app:${IMAGE_TAG} .
          trivy image --exit-code 1 --severity HIGH,CRITICAL --ignore-unfixed netflix-app:${IMAGE_TAG}
        '''
      }
    }
    stage('Push to Amazon ECR') {
      steps {
        sh '''
          set -eu
          ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
          REGISTRY=${ACCOUNT_ID}.dkr.ecr.${AWS_DEFAULT_REGION}.amazonaws.com
          aws ecr describe-repositories --repository-names ${ECR_REPOSITORY} >/dev/null
          aws ecr get-login-password --region ${AWS_DEFAULT_REGION} | docker login --username AWS --password-stdin ${REGISTRY}
          docker tag netflix-app:${IMAGE_TAG} ${REGISTRY}/${ECR_REPOSITORY}:${IMAGE_TAG}
          docker push ${REGISTRY}/${ECR_REPOSITORY}:${IMAGE_TAG}
        '''
      }
    }
    stage('Update GitOps Repository') {
      steps {
        sshagent(credentials: ['gitops-ssh-key']) {
          sh '''
            set -eu
            rm -rf gitops-work
            git clone --branch ${GITOPS_BRANCH} ${GITOPS_REPO_SSH} gitops-work
            cd gitops-work
            sed -i "s|tag: .*|tag: \"${IMAGE_TAG}\"|" charts/netflix-app/values.yaml
            git config user.name "Jenkins CI"
            git config user.email "jenkins@example.invalid"
            git add charts/netflix-app/values.yaml
            if git diff --cached --quiet; then echo "No GitOps change"; exit 0; fi
            git commit -m "chore(release): deploy netflix-app ${IMAGE_TAG}"
            git push origin ${GITOPS_BRANCH}
          '''
        }
      }
    }
  }
  post {
    always { sh 'docker image prune -f || true' }
    success { echo 'CI completed and GitOps repository updated. Argo CD will reconcile the cluster.' }
    failure { echo 'Pipeline failed. Review the stage logs and security reports before retrying.' }
  }
}
