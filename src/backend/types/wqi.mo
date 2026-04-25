import Common "common";

module {
  public type Timestamp = Common.Timestamp;
  public type LocationId = Common.LocationId;

  /// Input parameters for WQI calculation
  public type WaterParams = {
    pH : Float;
    dissolvedOxygen : Float; // mg/L
    bod : Float;             // mg/L
    turbidity : Float;       // NTU
    tds : Float;             // mg/L
  };

  /// Sub-index computed for a single parameter
  public type SubIndex = {
    parameter : Text;
    value : Float;
    qi : Float;   // normalized sub-index (0–100)
    weight : Float;
  };

  /// WQI category classification
  public type WQICategory = {
    #Excellent;   // 90–100
    #Good;        // 70–89
    #Medium;      // 50–69
    #Poor;        // 25–49
    #VeryPoor;    // 0–24
  };

  /// Result of a single WQI calculation
  public type WQIResult = {
    score : Float;          // 0–100
    category : WQICategory;
    subIndices : [SubIndex];
    params : WaterParams;
    timestamp : Timestamp;
    locationName : Text;
  };

  /// Entry stored in calculation history
  public type HistoryEntry = {
    id : Nat;
    result : WQIResult;
  };

  /// Predefined location with simulated water quality data
  public type Location = {
    id : LocationId;
    name : Text;
    params : WaterParams;
  };
};
