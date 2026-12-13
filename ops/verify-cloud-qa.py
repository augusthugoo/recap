#!/usr/bin/env python3
"""Fail closed: staging-only config and exact generated schema. No network."""
import json
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def require(condition, message):
    if not condition:
        raise SystemExit('STOP: ' + message)

def schema(path):
    with sqlite3.connect(':memory:') as db:
        db.execute('PRAGMA foreign_keys=ON')
        db.executescript(path.read_text(encoding='utf-8'))
        require(not db.execute('PRAGMA foreign_key_check').fetchall(), 'Foreign key violation')
        return db.execute("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name").fetchall()

def main():
    config = json.loads((ROOT/'apps/api/wrangler.staging.json').read_text())
    require(config.get('name') == 'recap-app-staging', 'Wrong worker')
    require(config.get('account_id') == '4e1923218739dc04682173b6f52524e9', 'Wrong account')
    require(config.get('d1_databases') == [{'binding':'DB','database_name':'recap-staging','database_id':'ff65d0d0-5e54-4d06-9ead-fe1945f22cc8'}], 'Wrong D1 binding')
    require(config.get('workers_dev') is False and config.get('preview_urls') is False, 'Public URL must remain disabled')
    require(not config.get('route') and not config.get('routes') and not config.get('env'), 'Unexpected routes/environments')
    require(config.get('vars') == {'ENABLE_CLOUD_API':'false','RECAP_ENV':'staging'}, 'Cloud API must remain disabled')
    require(config.get('main') == 'worker.mjs', 'Unexpected entry point')
    allowed = {'name','account_id','main','compatibility_date','compatibility_flags','workers_dev','preview_urls','vars','d1_databases','assets'}
    require(set(config) <= allowed, 'Unexpected config key')
    production = json.loads((ROOT/'apps/api/wrangler.production.json').read_text())
    require(production.get('vars',{}).get('ENABLE_CLOUD_API') == 'false', 'Production API must remain disabled')
    migrations = ROOT/'apps/api/migrations'
    require([p.name for p in sorted(migrations.glob('*.sql'))] == ['0001_auth_profiles.sql'], 'Unexpected migration list')
    versioned = schema(migrations/'0001_auth_profiles.sql')
    generated = schema(ROOT/'.recap-local/v03/0001_cloud_candidate.sql')
    require(versioned == generated, 'Generated and versioned schemas differ')
    tables = {r[1] for r in versioned if r[0]=='table'}
    require(tables == {'user','session','account','verification','rateLimit','player_profiles','player_private'}, 'Unexpected tables')
    print('CLOUD QA GUARD OK: 7 tables, matching schemas, isolated staging, public API disabled.')

if __name__ == '__main__':
    main()
