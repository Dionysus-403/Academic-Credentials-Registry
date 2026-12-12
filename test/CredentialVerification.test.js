const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CredentialRegistry - Verification", function () {

    let registry;
    let admin;
    let issuer;
    let verifier;
    let credentialHash;
    let credentialId;

    beforeEach(async function () {

        [admin, issuer, verifier] = await ethers.getSigners();

        const CredentialRegistry =
            await ethers.getContractFactory("CredentialRegistry");

        registry = await CredentialRegistry.deploy();
        await registry.waitForDeployment();

        await registry.connect(admin).authorizeIssuer(issuer.address);

        credentialHash = ethers.id("Academic Certificate 001");
        credentialId = ethers.toBeHex(1, 32);

        await registry.connect(issuer).registerCredential(credentialHash);
    });

    // Test 1: Valid credential
    it("Should verify a valid and active credential", async function () {

        expect(
            await registry.verifyCredential(credentialId, credentialHash)
        ).to.equal(true);

    });

    // Test 2: Non-existent credential
    it("Should reject verification of a non-existent credential", async function () {

        const invalidId = ethers.toBeHex(999, 32);

        expect(
            await registry.verifyCredential(invalidId, credentialHash)
        ).to.equal(false);

    });

    // Test 3: Incorrect hash
    it("Should reject verification with an incorrect hash", async function () {

        const incorrectHash = ethers.id("Modified Certificate");

        expect(
            await registry.verifyCredential(credentialId, incorrectHash)
        ).to.equal(false);

    });

    // Test 4: Public verification
    it("Should allow a public user to verify a credential", async function () {

        expect(
            await registry.connect(verifier).verifyCredential(
                credentialId,
                credentialHash
            )
        ).to.equal(true);

    });

});