# Getting Started with Sops

This is an example of how to store secrets with sops using a gpg key. In the real world, a key stored in a cloud service provider will be used instead. This local demonstration, along with the resources at the bottom, will serve as an example for how to use sops.

## Prerequisites

To begin, download or install `sops` for your [platform](https://github.com/mozilla/sops/releases). On Mac, Brew can be used

```
brew install sops
```

You'll also need to download or install `gpg` for your [platform](https://gnupg.org/download/index.html). On Mac, Brew can be used

```
brew install gnupg
```

Next, you'll import the public-private keypair for gpg.

```
gpg --import public.key
gpg --import private.key
```

**Important** 🚫
> A private key should never be stored in source control! This is for ease of demonstration purposes only, and this private key was made only for this use.

## Encrypting Config Files

sops can be used to create confg files to hold secret values. In the repo is a .sops.yaml configuration file that specifies the public key fingerprint to use when encrypting a file. To create a .yaml config file with the sample public key:

```
sops sample-encrypted-config.yaml
```

A template file will be presented and you'll be able to edit the yaml as desired. Remember, only the _values_ are encrypted - not the keys.


## Decrypting Config Files

Similarly, sops can be used to decrypt files. There is a sample file, `sample-encrypted-config.yaml`, that can be decrypted with the included private key.

```
sops -d sample-encrypted-config.yaml
```

# Resources

[Protecting Secrets with Sops](https://redislabs.atlassian.net/wiki/spaces/RED/pages/1366458444/Protecting+Secrets+with+SOPS)

[Mozilla Sops Show and Tell](https://www.youtube.com/watch?v=V2PRhxphH2w)
