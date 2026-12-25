pipeline {
    agent any

    stages {
        stage('Build image') {
            steps {
                sh 'docker compose -p wordwell build'
            }
        }

        stage('Deploy container') {
            steps {
                sh 'docker compose -p wordwell up -d'
            }
        }
    }
}