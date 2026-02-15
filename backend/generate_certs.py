"""
Generate self-signed SSL certificates for development/local HTTPS.
Certificates include IP SANs so mobile devices can connect via IP address.
"""

import os
import datetime
from cryptography import x509
from cryptography.x509.oid import NameOID
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.backends import default_backend
import ipaddress


CERT_DIR = os.environ.get("CERT_DIR", "/app/certs")
CERT_FILE = os.path.join(CERT_DIR, "cert.pem")
KEY_FILE = os.path.join(CERT_DIR, "key.pem")


def generate_self_signed_cert():
    """Generate a self-signed certificate with broad SAN coverage."""
    if os.path.exists(CERT_FILE) and os.path.exists(KEY_FILE):
        print(f"✅ SSL certificates already exist at {CERT_DIR}")
        return CERT_FILE, KEY_FILE

    os.makedirs(CERT_DIR, exist_ok=True)

    # Generate RSA private key
    key = rsa.generate_private_key(
        public_exponent=65537,
        key_size=2048,
        backend=default_backend(),
    )

    # Build certificate subject
    subject = issuer = x509.Name([
        x509.NameAttribute(NameOID.COUNTRY_NAME, "US"),
        x509.NameAttribute(NameOID.STATE_OR_PROVINCE_NAME, "Local"),
        x509.NameAttribute(NameOID.LOCALITY_NAME, "Development"),
        x509.NameAttribute(NameOID.ORGANIZATION_NAME, "MeetAI"),
        x509.NameAttribute(NameOID.COMMON_NAME, "meetai.local"),
    ])

    # Subject Alternative Names - include common LAN IPs and localhost
    san_list = [
        x509.DNSName("localhost"),
        x509.DNSName("meetai.local"),
        x509.DNSName("*.local"),
        x509.IPAddress(ipaddress.IPv4Address("0.0.0.0")),
        x509.IPAddress(ipaddress.IPv4Address("127.0.0.1")),
        x509.IPAddress(ipaddress.IPv6Address("::1")),
    ]

    # Add common private network ranges
    for i in range(256):
        san_list.append(x509.IPAddress(ipaddress.IPv4Address(f"192.168.1.{i}")))
        san_list.append(x509.IPAddress(ipaddress.IPv4Address(f"192.168.0.{i}")))
        san_list.append(x509.IPAddress(ipaddress.IPv4Address(f"10.0.0.{i}")))

    cert = (
        x509.CertificateBuilder()
        .subject_name(subject)
        .issuer_name(issuer)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(datetime.datetime.utcnow())
        .not_valid_after(datetime.datetime.utcnow() + datetime.timedelta(days=365))
        .add_extension(
            x509.SubjectAlternativeName(san_list),
            critical=False,
        )
        .sign(key, hashes.SHA256(), default_backend())
    )

    # Write private key
    with open(KEY_FILE, "wb") as f:
        f.write(key.private_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PrivateFormat.TraditionalOpenSSL,
            encryption_algorithm=serialization.NoEncryption(),
        ))

    # Write certificate
    with open(CERT_FILE, "wb") as f:
        f.write(cert.public_bytes(serialization.Encoding.PEM))

    print(f"🔐 SSL certificates generated at {CERT_DIR}")
    return CERT_FILE, KEY_FILE


if __name__ == "__main__":
    cert, key = generate_self_signed_cert()
    print(f"  Certificate: {cert}")
    print(f"  Private Key: {key}")
