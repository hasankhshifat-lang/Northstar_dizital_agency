from app import parsers
from tests.conftest import SAMPLE


def test_parses_two_faults():
    blocks = parsers.parse_ismm_blocks(SAMPLE)
    assert [b["fault_number"] for b in blocks] == ["FID107678", "FID107685"]
    a, b = blocks
    assert a["site_fault_number"] == "MHA-ICA1-FID14524"
    assert a["ismm_id"] == 107678 and a["ismm_url"].endswith("/fault/107678")
    assert a["fault_type"] == "Other: Wall fan blocking the cannel door"
    assert a["description"] == ""
    assert a["location"] == "MHA ICA - Tuas Checkpoint"
    assert a["location_remarks"] == "K9 Cannel 27"
    assert a["priority_raw"] == "Priority 3 - Normal"
    assert a["created_date"] == "2026-12-07 20:31:35"
    assert b["location"] == "MHA ICA - Tuas Checkpoint > Admin Block > Level 1"
    assert b["description"].startswith("Admin Block, East Wing")


def test_priority():
    assert parsers.classify_priority("Priority 3 - Normal") == ("NORMAL", False)
    assert parsers.classify_priority("Priority 2 - Urgent") == ("URGENT", False)
    assert parsers.classify_priority("Priority 1 - Emergency") == ("URGENT", False)
    assert parsers.classify_priority("something new") == ("URGENT", True)


def test_fault_refs():
    refs = parsers.extract_fault_refs("MHA-ICA1-FID14527 done. Also FID 107678 checked, FID14524 pending")
    assert {"site": "MHA-ICA1-FID14527", "digits": "14527"} in refs
    assert {"fid_digits": "107678"} in refs
    assert {"fid_digits": "14524"} in refs
    assert len(refs) == 3


def test_status():
    assert parsers.detect_status("FID: 1\nSTATUS: COMPLETED\n")[0] == "COMPLETED"
    assert parsers.detect_status("WC sensor replaced and tested ok")[0] == "COMPLETED"
    assert parsers.detect_status("pending material, motor to order")[0] == "PENDING_MATERIAL"
    assert parsers.detect_status("attended, fan shifted, pending bracket material")[0] == "PENDING_MATERIAL"
    assert parsers.detect_status("attended, checking insulation")[0] == "IN_PROGRESS"
    assert parsers.detect_status("need EOT for this")[0] == "EOT_NEEDED"
    assert parsers.detect_status("photo attached")[0] is None
