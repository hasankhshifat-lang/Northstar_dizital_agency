// Same layouts as the real ISMM texts (phone numbers and names replaced).
export const NORMAL_TWO = `Fault Number - FID107678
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
`;

// The urgent layout from the ISMM app: indented, "Trade Category", "Type of Fault", 12-hour date, unlabeled location line.
export const URGENT_APP = `Fault Number - FID107600
        Site Fault Number - MHA-ICA1-FID14511
        Trade - Security
        Trade Category - Vehicle Barrier System
        Type of Fault - -
        Impact - Affecting Public
        Description - DAB hit by vehicle (XX1234) at A6 Cargo Booth 11
        Reported By - Test Reporter
        Created Date - 7 December 26 12:33 PM

        MHA ICA - Tuas Checkpoint > A6 Cargo Zone
        
        Location Remarks - A6 Cargo Booth 11
        End User Name - ICA OPS
        End User Priority - Priority 2 - Urgent
        End User Contact Number - 60000000

        https://ismm-midland.sg/app/fault/107600`;

export const FORM = (remark: string, fid = "14526") => `FID Number: ${fid}
Location:Admin Blk L4 East wing male toilet near villard room 
Completion Date: 07/12/26
Trade: Plumbing 
Description: male toilet near villard room WC choked
Action Taken: we clear tha choke and back to normal WC 
Remark: ${remark}`;
