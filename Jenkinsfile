
pipeline {
    agent any

    options {
        ansiColor('xterm')
    }

    tools {
        nodejs 'NodeJS-22'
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
                bat 'if exist simple-report.html del /q simple-report.html'
            }
        }

        stage('Stop Existing Application') {
            steps {
                bat 'call jenkins-stop-app.cmd'
            }
        }

        stage('Start Application') {
            steps {
                withCredentials([
                    string(credentialsId: 'MONGODB_URI', variable: 'MONGODB_URI'),
                    string(credentialsId: 'JWT_SECRET', variable: 'JWT_SECRET'),
                    string(credentialsId: 'SESSION_SECRET', variable: 'SESSION_SECRET'),
                    string(credentialsId: 'NODE_ENV', variable: 'NODE_ENV'),
                    string(credentialsId: 'PORT', variable: 'PORT'),
                    string(credentialsId: 'ADMIN_REGISTRATION_SECRET', variable: 'ADMIN_REGISTRATION_SECRET')
                ]) {
                    bat 'call jenkins-start-app.cmd'
                }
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
                    bat '"C:\\Program Files\\Git\\bin\\bash.exe" ./run-tests.sh'
                }
            }
        }
    }

    post {
        always {
            script {

                // Stop application after test execution.
                bat 'call jenkins-stop-app.cmd'

                if (fileExists('allure-results')) {

                    // Publish Allure report using the Jenkins Allure plugin.
                    catchError(buildResult: 'UNSTABLE', stageResult: 'UNSTABLE') {
                        allure([
                            includeProperties: false,
                            jdk: '',
                            results: [[path: 'allure-results']]
                        ])
                    }

                    // Generate custom standalone HTML report.
                    catchError(buildResult: 'UNSTABLE', stageResult: 'UNSTABLE') {
                        bat 'npm run report:simple'
                    }

                } else {
                    echo 'Allure results directory not found.'
                }

                // Archive test results and evidence.
                archiveArtifacts(
                    artifacts: 'allure-results/**, allure-report/**, simple-report.html, cypress/screenshots/**, cypress/videos/**',
                    allowEmptyArchive: true
                )

                // Send build notification with custom HTML report.
                withCredentials([
                    string(
                        credentialsId: 'JENKINS_EMAIL_RECIPIENT',
                        variable: 'EMAIL_RECIPIENT'
                    )
                ]) {
                    def buildResult = currentBuild.currentResult

                    if (fileExists('simple-report.html')) {
                        emailext(
                            to: env.EMAIL_RECIPIENT,
                            subject: "${buildResult}: ${env.JOB_NAME} - Build #${env.BUILD_NUMBER}",
                            mimeType: 'text/html',
                            attachmentsPattern: 'simple-report.html',
                            body: """
                                <html>
                                <body>
                                    <h2>Jenkins Build Notification</h2>

                                    <p><b>Job:</b> ${env.JOB_NAME}</p>
                                    <p><b>Build Number:</b> #${env.BUILD_NUMBER}</p>
                                    <p><b>Build Status:</b> ${buildResult}</p>
                                    <p><b>Duration:</b> ${currentBuild.durationString}</p>

                                    <hr>

                                    <p>
                                        <b>Jenkins Build:</b>
                                        <a href="${env.BUILD_URL}">${env.BUILD_URL}</a>
                                    </p>

                                    <p>
                                        <b>Allure Report:</b>
                                        <a href="${env.BUILD_URL}allure/">
                                            View Allure Report in Jenkins
                                        </a>
                                    </p>

                                    <p>The custom Cypress HTML report is attached.</p>

                                    <hr>

                                    <p>Automated notification from Jenkins.</p>
                                </body>
                                </html>
                            """
                        )
                    } else {
                        echo 'Simple HTML report was not generated. Sending notification without attachment.'

                        emailext(
                            to: env.EMAIL_RECIPIENT,
                            subject: "${buildResult}: ${env.JOB_NAME} - Build #${env.BUILD_NUMBER}",
                            mimeType: 'text/html',
                            body: """
                                <h2>Jenkins Build Notification</h2>
                                <p><b>Build Status:</b> ${buildResult}</p>
                                <p><a href="${env.BUILD_URL}">View Jenkins Build</a></p>
                                <p>Simple HTML report was not generated.</p>
                            """
                        )
                    }
                }
            }
        }
    }
}
