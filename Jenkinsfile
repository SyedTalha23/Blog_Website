
pipeline {
    agent any

    options {
        ansiColor('xterm')
    }

    tools {
        nodejs 'NodeJS-22'
    }

    stages {
        stage('Test Email Notification') {
            steps {
                withCredentials([
                    string(
                        credentialsId: 'JENKINS_EMAIL_RECIPIENT',
                        variable: 'EMAIL_RECIPIENT'
                    )
                ]) {
                    emailext(
                        to: "${EMAIL_RECIPIENT}",
                        subject: "Jenkins SMTP Test - ${env.JOB_NAME} #${env.BUILD_NUMBER}",
                        mimeType: 'text/html',
                        body: """
                            <h2>Jenkins Email Test Successful</h2>
                            <p>Jenkins successfully sent this email through Gmail SMTP.</p>
                            <p><b>Job:</b> ${env.JOB_NAME}</p>
                            <p><b>Build:</b> #${env.BUILD_NUMBER}</p>
                            <p><b>Build URL:</b> <a href="${env.BUILD_URL}">${env.BUILD_URL}</a></p>
                        """
                    )
                }
            }
        }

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
