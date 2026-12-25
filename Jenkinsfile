pipeline {
    agent any

    environment {
        DB_PASSWORD = credentials('DB_PASSWORD')
        MYSQL_ROOT_PASSWORD = credentials('MYSQL_ROOT_PASSWORD')
    }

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