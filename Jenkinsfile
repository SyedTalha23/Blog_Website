
pipeline {
    agent any

    options {
        ansiColor('xterm')
    }

    tools {
        nodejs 'NodeJS-22'
    }

    stage('Test ANSI Colors') {
    steps {
        echo '\u001B[31mRED TEXT TEST\u001B[0m'
        echo '\u001B[32mGREEN TEXT TEST\u001B[0m'
    }
}

    stages {
        stage('Install Dependencies') {
            steps {
                bat 'npm ci'
            }
        }

        stage('Clean Previous Test Results') {
            steps {
                bat 'if exist allure-results rmdir /s /q allure-results'
                bat 'if exist allure-report rmdir /s /q allure-report'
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
