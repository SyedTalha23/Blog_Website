
pipeline {
    agent any

    tools {
        nodejs 'NodeJS-22'
    }

    stages {
        stage('Install Dependencies') {
            steps {
                bat 'npm ci'
            }
        }

        stage('Run Cypress Tests') {
            steps {
                withCredentials([
                    string(
                        credentialsId: 'ADMIN_REGISTRATION_SECRET',
                        variable: 'ADMIN_REGISTRATION_SECRET'
                    )
                ]) {
                    bat '''
                        "C:\\Program Files\\Git\\bin\\bash.exe" ./run-tests.sh
                    '''
                }
            }
        }
    }

    post {
        always {
            archiveArtifacts(
                artifacts: 'allure-results/**, cypress/screenshots/**, cypress/videos/**',
                allowEmptyArchive: true
            )

            script {
                if (fileExists('allure-results')) {
                    allure([
                        includeProperties: false,
                        jdk: '',
                        results: [[path: 'allure-results']]
                    ])
                } else {
                    echo 'Allure results directory not found.'
                }
            }
        }
    }
}
