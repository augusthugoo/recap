#!/usr/bin/env python3
"""Original RED v30, local QA only. Snapshot read, compute outside lock, guarded publication. No remote access."""
from pathlib import Path
import argparse, hashlib, sqlite3, sys, tempfile, zipfile, datetime
ROOT=Path(__file__).resolve().parents[1]
ARCHIVE=ROOT/'reference/PULSE_BY_HUAU_1_0_BETA_INTEGRADA_v30.zip'
EXPECTED='b212d88ef4cf7c761310ec21d9d784d7d59b1fd44482d5dfc79644583e5bf205'
parser=argparse.ArgumentParser();parser.add_argument('--qa',action='store_true',required=True);args=parser.parse_args()
if hashlib.sha256(ARCHIVE.read_bytes()).hexdigest()!=EXPECTED:raise SystemExit('STOP: archivo matemático distinto del original.')
base=ROOT/'.recap-local/qa06';path=base/'recap.sqlite'
if not (base/'ready').is_file() or not path.is_file() or base.resolve()!=base or path.resolve()!=path:raise SystemExit('STOP: laboratorio QA no preparado.')
try:import networkx as nx
except ImportError:raise SystemExit('Falta networkx en este Python. Ver docs/21_SPORTS_RATING_ENGINE.md; RED no modificado.')
with tempfile.TemporaryDirectory() as d:
    tmp=Path(d);prefix='PULSE_Cierre_Integral_v30/'
    with zipfile.ZipFile(ARCHIVE) as z:
        for name in ['reference/master_v12.py','reference/red_v16.py','src/red_graph_v30.py','src/red_v30.py']:
            p=tmp/name;p.parent.mkdir(exist_ok=True);p.write_bytes(z.read(prefix+name))
    sys.path[:0]=[str(tmp/'src'),str(tmp/'reference')]
    from master_v12 import Player,Match
    from red_v30 import PulseRedV30
    db=sqlite3.connect(str(path));db.execute('PRAGMA foreign_keys=ON');db.row_factory=sqlite3.Row
    # Read a consistent snapshot, release lock before computing, then guard publication.
    try:
        db.execute('BEGIN')
        seq=db.execute('SELECT coalesce(max(seq),0) FROM sports_accepted').fetchone()[0];voids=db.execute('SELECT count(*) FROM sports_voided').fetchone()[0]
        rows=db.execute('SELECT id,country_iso FROM player_profiles ORDER BY id').fetchall();ids={r['id']:i for i,r in enumerate(rows)}
        players=[Player(i,r['country_iso'],'QA') for i,r in enumerate(rows)]
        asof=datetime.datetime.now(datetime.timezone.utc);matches=[]
        utc=lambda t:datetime.datetime.fromtimestamp(t/1000,datetime.timezone.utc)
        for r in db.execute('SELECT m.* FROM sports_matches m JOIN sports_accepted a ON a.match_id=m.id LEFT JOIN sports_voided v ON v.match_id=m.id WHERE v.match_id IS NULL ORDER BY a.seq'):
            teams=[[],[]]
            for p in db.execute('SELECT player_id,side FROM sports_participants WHERE match_id=? ORDER BY side,position',(r['id'],)):teams[p['side']].append(ids[p['player_id']])
            games=tuple(tuple(g) for g in db.execute('SELECT a,b FROM sports_games WHERE match_id=? ORDER BY game_no',(r['id'],)))
            matches.append(Match(r['id'],utc(r['played_at']),tuple(teams[0]),tuple(teams[1]),games,r['format']))
        db.commit()
        # Original algorithm, not a JS approximation. Country scope is original.
        model=PulseRedV30(players,matches,asof)
        stamp=int(asof.timestamp()*1000);result=[(r['id'],model.snapshot(i).score,stamp,seq,voids,'red-v30-python-networkx-'+nx.__version__) for i,r in enumerate(rows)]
        db.execute('BEGIN IMMEDIATE')
        latest=db.execute('SELECT coalesce(max(seq),0) FROM sports_accepted').fetchone()[0];latest_voids=db.execute('SELECT count(*) FROM sports_voided').fetchone()[0]
        if (seq,voids)!=(latest,latest_voids):
            db.rollback();print('RED QA: snapshot superado por un evento nuevo; se descarta.');sys.exit(0)
        db.execute('DELETE FROM recap_red_projection');db.executemany('INSERT INTO recap_red_projection VALUES(?,?,?,?,?,?)',result);db.commit();print(f'RED QA OK: {len(players)} jugadores, {len(matches)} partidos, NetworkX {nx.__version__}.')
    except BaseException:db.rollback();raise
    finally:db.close()
