import List "mo:core/List";
import Time "mo:core/Time";
import Types "../types/wqi";
import WQILib "../lib/wqi";

mixin (
  history : List.List<Types.HistoryEntry>,
) {
  var nextId : Nat = 0;
  /// Calculate WQI for the given parameters, persist the result, and return it.
  public func calculateWQI(
    params : Types.WaterParams,
    locationName : Text,
  ) : async Types.WQIResult {
    let timestamp : Types.Timestamp = Time.now();
    let result = WQILib.calculate(params, locationName, timestamp);
    let entry : Types.HistoryEntry = { id = nextId; result };
    history.add(entry);
    nextId += 1;
    result;
  };

  /// Return all persisted calculation history entries.
  public query func getHistory() : async [Types.HistoryEntry] {
    history.toArray();
  };

  /// Clear all calculation history.
  public func clearHistory() : async () {
    history.clear();
    nextId := 0;
  };

  /// Return simulated water quality parameters for a predefined location.
  public query func getLocationData(locationId : Types.LocationId) : async ?Types.Location {
    WQILib.getLocationParams(locationId);
  };

  /// Return all predefined locations.
  public query func getAllLocations() : async [Types.Location] {
    WQILib.allLocations();
  };
};
