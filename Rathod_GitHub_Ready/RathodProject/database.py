"""EVENTORA - database layer (SQLite). All SQL helpers live here.
The table definitions are in schema.sql."""
import sqlite3,json,secrets
from werkzeug.security import generate_password_hash
from config import BASE,DB,ADMIN_EMAIL,LEGACY_ADMIN_EMAIL,ADMIN_PASSWORD

def db(): c=sqlite3.connect(DB); c.row_factory=sqlite3.Row; return c
def init_db():
 DB.parent.mkdir(parents=True,exist_ok=True); c=db()
 c.executescript((BASE/'schema.sql').read_text(encoding='utf-8'))
 if not c.execute('SELECT id FROM users WHERE email=?',(ADMIN_EMAIL,)).fetchone(): c.execute('INSERT INTO users(uid,name,email,password_hash,role) VALUES(?,?,?,?,?)',('admin_'+secrets.token_urlsafe(10),'Eventora Admin',ADMIN_EMAIL,generate_password_hash(ADMIN_PASSWORD),'admin'))
 else: c.execute("UPDATE users SET role='admin' WHERE email=?",(ADMIN_EMAIL,))
 if not c.execute('SELECT id FROM users WHERE email=?',(LEGACY_ADMIN_EMAIL,)).fetchone(): c.execute('INSERT INTO users(uid,name,email,password_hash,role) VALUES(?,?,?,?,?)',('legacy_admin_'+secrets.token_urlsafe(10),'Eventora Admin',LEGACY_ADMIN_EMAIL,generate_password_hash(ADMIN_PASSWORD),'admin'))
 else: c.execute("UPDATE users SET role='admin' WHERE email=?",(LEGACY_ADMIN_EMAIL,))
 # One-time migration: make the supplied demo admin credentials work with an older Eventora database.
 if not c.execute("SELECT 1 FROM kv WHERE path='system/admin_bootstrapped'").fetchone():
  c.execute("UPDATE users SET password_hash=?, role='admin' WHERE email IN (?,?)", (generate_password_hash(ADMIN_PASSWORD), ADMIN_EMAIL, LEGACY_ADMIN_EMAIL))
  c.execute("INSERT OR REPLACE INTO kv(path,value) VALUES('system/admin_bootstrapped','true')")
 c.commit();c.close()
def cp(p): return '/'.join(x for x in p.strip('/').split('/') if x)
def nested(o,ks,v):
 cur=o
 for k in ks[:-1]:
  if not isinstance(cur,dict): return
  cur=cur.setdefault(k,{})
 if ks and isinstance(cur,dict): cur[ks[-1]]=v
def getv(p):
 p=cp(p);c=db()
 if not p:
  rows=c.execute('SELECT path,value FROM kv').fetchall();c.close();t={}
  for r in rows:nested(t,r['path'].split('/'),json.loads(r['value']))
  return t
 r=c.execute('SELECT value FROM kv WHERE path=?',(p,)).fetchone()
 if r:c.close();return json.loads(r['value'])
 rows=c.execute('SELECT path,value FROM kv WHERE path LIKE ?',(p+'/%',)).fetchall();c.close()
 if not rows:return None
 t={};pre=p+'/'
 for r in rows:nested(t,r['path'][len(pre):].split('/'),json.loads(r['value']))
 return t
def putv(p,v,merge=False):
 p=cp(p); c=db()
 if merge:
  old=getv(p)
  if isinstance(old,dict) and isinstance(v,dict):
   old.update(v); v=old
 c.execute('DELETE FROM kv WHERE path=? OR path LIKE ?',(p,p+'/%'))
 c.execute('INSERT OR REPLACE INTO kv(path,value) VALUES(?,?)',(p,json.dumps(v,ensure_ascii=False)))
 # Keep the canonical users table synchronized with the user profile stored by the UI.
 parts=p.split('/')
 if len(parts)>=2 and parts[0]=='users' and isinstance(v,dict):
  uid=parts[1]
  fields={k:v.get(k) for k in ('name','email','phone','photo','dob','address') if k in v}
  if fields:
   allowed={'name','email','phone','photo','dob','address'}
   sets=[]; vals=[]
   for k,val in fields.items():
    if k in allowed:
     sets.append(k+'=?'); vals.append(val or '')
   if sets:
    vals.append(uid)
    c.execute('UPDATE users SET '+','.join(sets)+' WHERE uid=?', vals)
 c.commit(); c.close()

def delv(p):
 p=cp(p);c=db();c.execute('DELETE FROM kv WHERE path=? OR path LIKE ?',(p,p+'/%'));c.commit();c.close()
def pub(r):
 return None if not r else {'uid':r['uid'],'id':r['id'],'name':r['name'],'email':r['email'],'phone':r['phone'],'photo':r['photo'],'dob':r['dob'],'address':r['address'],'role':r['role']}
