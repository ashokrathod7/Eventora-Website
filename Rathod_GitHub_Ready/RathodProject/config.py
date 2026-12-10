"""EVENTORA - settings only (paths, admin account, Razorpay keys). No logic here."""
from pathlib import Path
from datetime import datetime, timedelta, timezone
import sqlite3,json,os,secrets,uuid,re,hmac,hashlib,smtplib
try:
    from dotenv import load_dotenv
except Exception:
    load_dotenv = None
BASE=Path(__file__).resolve().parent
if load_dotenv:
    load_dotenv(BASE/'.env')
DB=BASE/'instance'/'eventora.db'
UPLOADS=BASE/'static'/'uploads'
ADMIN_EMAIL='rathodashok0103@gmail.com'; LEGACY_ADMIN_EMAIL='admin@eventhubpro.com'; ADMIN_PASSWORD=os.environ.get('EVENTORA_ADMIN_PASSWORD','Admin@12345')
RAZORPAY_KEY_ID=os.environ.get('RAZORPAY_KEY_ID','').strip()
RAZORPAY_KEY_SECRET=os.environ.get('RAZORPAY_KEY_SECRET','').strip()
RAZORPAY_WEBHOOK_SECRET=os.environ.get('RAZORPAY_WEBHOOK_SECRET','').strip()

SECRET_KEY=os.environ.get('EVENTORA_SECRET_KEY','eventora-local-change-me')
