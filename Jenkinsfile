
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
                bat 'if exist allure-report.zip del /q allure-report.zip'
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
                if (fileExists('allure-results')) {

                    // Publish the Allure report in Jenkins first.
                    catchError(buildResult: 'UNSTABLE', stageResult: 'UNSTABLE') {
                        allure([
                            includeProperties: false,
                            jdk: '',
                            results: [[path: 'allure-results']]
                        ])
                    }

                    // Regenerate the standalone HTML report after publishing.
                    catchError(buildResult: 'UNSTABLE', stageResult: 'UNSTABLE') {
                        bat 'npm run allure:generate'
                    }

                    // Create ZIP after Allure publishing and report generation.
                    if (fileExists('allure-report')) {
                        catchError(buildResult: 'UNSTABLE', stageResult: 'UNSTABLE') {
                            bat '"C:\\Program Files\\Git\\bin\\bash.exe" -c "tar -a -c -f allure-report.zip -C allure-report . && test -s allure-report.zip && ls -lh allure-report.zip && echo Allure ZIP successfully created"'
                        }
                    } else {
                        echo 'Allure HTML report was not generated.'
                    }

                } else {
                    echo 'Allure results directory not found.'
                }

                // Verify ZIP before archiving.
                echo 'Checking ZIP before artifact archiving...'
                bat 'if exist allure-report.zip (dir /a allure-report.zip) else (echo ERROR: ZIP NOT FOUND & exit /b 1)'

                // Archive reports, results and test evidence.
                archiveArtifacts(
                    artifacts: 'allure-results/**, allure-report/**, allure-report.zip, cypress/screenshots/**, cypress/videos/**',
                    allowEmptyArchive: true
                )

                // Verify ZIP after archiving.
                echo 'Checking ZIP after artifact archiving...'
                bat 'if exist allure-report.zip (dir /a allure-report.zip) else (echo ERROR: ZIP NOT FOUND & exit /b 1)'

                // Send build notification.
                withCredentials([
                    string(
                        credentialsId: 'JENKINS_EMAIL_RECIPIENT',
                        variable: 'EMAIL_RECIPIENT'
                    )
                ]) {
                    def buildResult = currentBuild.currentResult

                    emailext(
                        to: env.EMAIL_RECIPIENT,
                        subject: "${buildResult}: ${env.JOB_NAME} - Build #${env.BUILD_NUMBER}",
                        mimeType: 'text/html',
                        // attachmentsPattern: 'allure-report.zip',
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

                                <p>
                                    The Allure HTML report is attached as
                                    <b>allure-report.zip</b>, if report generation succeeded.
                                </p>

                                <hr>

                                <p>Automated notification from Jenkins.</p>
                            </body>
                            </html>
                        """
                    )
                }
            }
        }
    }
}
