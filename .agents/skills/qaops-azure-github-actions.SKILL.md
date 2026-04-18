---
name: QAOps Playwright - Azure Cloud & GitHub Actions
description: Enterprise QAOps strategy mapping local Playwright execution securely into Azure Cloud using Service Principals.
version: 1.0.0
author: AI QA Engineer
license: MIT
testingTypes: [e2e, ci-cd, cloud]
frameworks: [playwright, azure]
languages: [typescript, javascript]
domains: [ci-cd, cloud]
---

# QAOps: Microsoft Azure Cloud Execution Strategy

When configuring Playwright to run across massive scalable infrastructure without managing local browsers, leverage **Microsoft Playwright Testing Service** within Azure.

## 1. Authentication Configuration (Azure CLI)

You must securely bridge GitHub Actions with your Azure resource via a Service Principal (SP).

### Step A: Identity Creation
Create the Service Principal with Contributor rights tightly scoped to your specific resource group:
```bash
az ad sp create-for-rbac \
  --name "github-playwright" \
  --role "Contributor" \
  --scopes "/subscriptions/<SUBSCRIPTION_ID>/resourceGroups/rrd" \
  --json-auth
```
**Important:** The resulting JSON output must be saved in GitHub Secrets as `AZURE_CREDENTIALS`.

### Step B: RBAC Blob Storage Configuration
If tests require persisting heavy trace/video artifacts directly onto Azure Blob Storage instead of GitHub, you must assign the `Storage Blob Data Contributor` role using the App ID generated above.

1. **Locate Target Storage Account ID:**
```bash
az storage account show \
  --name "pwstrgrrd9171" \
  --resource-group "rrd" \
  --query id -o tsv
```

2. **Assign the Binding Role:**
```bash
az role assignment create \
  --assignee "$(az ad sp list --display-name 'github-playwright' --query '[0].appId' -o tsv)" \
  --role "Storage Blob Data Contributor" \
  --scope "$(az storage account show --name pwstrgrrd9171 --resource-group rrd --query id -o tsv)"
```

## 2. CI/CD Architecture

- Avoid maintaining local browsers inside your CI runner. Use the customized `playwright.service.config.ts`.
- The GitHub pipeline must invoke the `azure/login` action referencing the `AZURE_CREDENTIALS` secret.
- The pipeline invokes `npx playwright test --config=playwright.service.config.ts`. Playwright identifies the `PLAYWRIGHT_SERVICE_URL` variable, securely bypassing the local execution layer and offloading tasks to the cloud grid efficiently.

## 3. Benefits of this QAOps Architecture

- **Elastic Scaling:** You can execute dozens of worker threads (`--workers=50`) concurrently without overloading the core GitHub Action runner's CPU constraint.
- **Reporting:** Reports and traces are effortlessly synchronized.
- **Security:** Standardized secure RBAC prevents arbitrary infrastructure exploitation limit breaches.
