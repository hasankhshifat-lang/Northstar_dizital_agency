import os

import tempfile
os.environ["FT_DATABASE_URL"] = "sqlite:///" + os.path.join(tempfile.mkdtemp(), "test.db")
os.environ["FT_WORKER_INTERVAL"] = "0"
os.environ["FT_MEDIA_DIR"] = tempfile.mkdtemp()

import pytest
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from sqlalchemy import create_engine

from app.db import Base
from app.notifier import Notifier

# Same layout as the real ISMM notifications (names and phone numbers replaced).
SAMPLE = """Fault Number - FID107678
Site Fault Number - MHA-ICA1-FID14524
Trade - ACMV
Category - Wall / Ceiling Fan
Type - Other: Wall fan blocking the cannel door
Impact - Localised to room
Description - 
Reported By - Call Centre Team 4
Created Date - 2026-12-07 20:31:35
Location - MHA ICA - Tuas Checkpoint
Location Remarks - K9 Cannel 27
End User Name - Test User
End User Priority - Priority 3 - Normal
End User Contact Number - 80000001
---------
https://ismm-midland.sg/app/fault/107678

Fault Number - FID107685
Site Fault Number - MHA-ICA1-FID14527
Trade - Plumbing and Sanitary
Category - WC / Squatting Pedestal
Type - Other: Sensor not working.
Impact - Localised to room
Description - Admin Block, East Wing, Level 1, Male Toilet , 2nd Cubicle , WC sensor not working.
Reported By - Call Centre Team 1
Created Date - 2026-12-07 22:25:39
Location - MHA ICA - Tuas Checkpoint > Admin Block > Level 1
Location Remarks - Admin Block, East Wing, Level 1, Male Toilet , 2nd Cubicle
End User Name - Duty Officer
End User Priority - Priority 3 - Normal
End User Contact Number - 80000002
---------
https://ismm-midland.sg/app/fault/107685
"""

URGENT_SAMPLE = SAMPLE.split("\n\n")[0].replace("FID107678", "FID107700").replace("FID14524", "FID14530") \
    .replace("Priority 3 - Normal", "Priority 2 - Urgent").replace("/107678", "/107700")


@pytest.fixture
def session():
    eng = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(eng)
    with sessionmaker(bind=eng, expire_on_commit=False)() as s:
        yield s


@pytest.fixture
def notifier():
    return Notifier()
