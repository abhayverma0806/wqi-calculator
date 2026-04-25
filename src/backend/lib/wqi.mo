import Types "../types/wqi";

module {
  // Predefined locations with simulated water quality data
  let LOCATIONS : [Types.Location] = [
    {
      id = "amazon";
      name = "Amazon River";
      params = { pH = 6.8; dissolvedOxygen = 8.2; bod = 1.5; turbidity = 3.2; tds = 120.0 };
    },
    {
      id = "thames";
      name = "Thames River";
      params = { pH = 7.4; dissolvedOxygen = 9.1; bod = 2.8; turbidity = 4.1; tds = 285.0 };
    },
    {
      id = "baikal";
      name = "Lake Baikal";
      params = { pH = 7.0; dissolvedOxygen = 11.5; bod = 0.8; turbidity = 0.9; tds = 97.0 };
    },
    {
      id = "ganges";
      name = "Ganges River";
      params = { pH = 7.8; dissolvedOxygen = 5.2; bod = 8.5; turbidity = 12.3; tds = 440.0 };
    },
    {
      id = "colorado";
      name = "Colorado River";
      params = { pH = 8.1; dissolvedOxygen = 7.3; bod = 3.2; turbidity = 6.7; tds = 390.0 };
    },
  ];

  /// Compute the normalized sub-index Qi for a parameter.
  /// Formula: Qi = (value - ideal) / (standard - ideal) * 100, clamped to [0, 100].
  public func computeQi(
    value : Float,
    ideal : Float,
    standard : Float,
  ) : Float {
    let raw = (value - ideal) / (standard - ideal) * 100.0;
    if (raw < 0.0) 0.0
    else if (raw > 100.0) 100.0
    else raw;
  };

  /// Compute all five sub-indices for the given water parameters.
  /// Weights: pH=0.18, DO=0.20, BOD=0.20, Turbidity=0.16, TDS=0.26
  /// Normalization references:
  ///   pH:        ideal=7.0, standard=8.5
  ///   DO:        ideal=14.6, standard=4.0  (higher is better → inverted formula)
  ///   BOD:       ideal=0.0, standard=5.0
  ///   Turbidity: ideal=0.0, standard=5.0
  ///   TDS:       ideal=0.0, standard=500.0
  public func computeSubIndices(params : Types.WaterParams) : [Types.SubIndex] {
    // DO is "higher is better": ideal=14.6 (best), standard=4.0 (worst)
    // Use same formula but with ideal=14.6 and standard=4.0 so that
    // DO=14.6 → Qi=0 (excellent) and DO=4.0 → Qi=100 (worst).
    [
      {
        parameter = "pH";
        value = params.pH;
        qi = computeQi(params.pH, 7.0, 8.5);
        weight = 0.18;
      },
      {
        parameter = "Dissolved Oxygen";
        value = params.dissolvedOxygen;
        qi = computeQi(params.dissolvedOxygen, 14.6, 4.0);
        weight = 0.20;
      },
      {
        parameter = "BOD";
        value = params.bod;
        qi = computeQi(params.bod, 0.0, 5.0);
        weight = 0.20;
      },
      {
        parameter = "Turbidity";
        value = params.turbidity;
        qi = computeQi(params.turbidity, 0.0, 5.0);
        weight = 0.16;
      },
      {
        parameter = "TDS";
        value = params.tds;
        qi = computeQi(params.tds, 0.0, 500.0);
        weight = 0.26;
      },
    ];
  };

  /// Calculate WQI score using weighted arithmetic formula:
  ///   WQI = sum(Qi * Wi) / sum(Wi)
  /// The result is inverted: score = 100 - WQI so that 100 = best quality.
  public func calculateScore(subIndices : [Types.SubIndex]) : Float {
    var weightedSum = 0.0;
    var totalWeight = 0.0;
    for (si in subIndices.values()) {
      weightedSum += si.qi * si.weight;
      totalWeight += si.weight;
    };
    let rawWqi = if (totalWeight == 0.0) 0.0 else weightedSum / totalWeight;
    // Invert: higher raw WQI means worse quality; score = 100 - rawWqi
    let score = 100.0 - rawWqi;
    if (score < 0.0) 0.0
    else if (score > 100.0) 100.0
    else score;
  };

  /// Classify a WQI score into a category.
  /// Excellent: 90–100, Good: 70–89, Medium: 50–69, Poor: 25–49, Very Poor: 0–24
  public func classifyScore(score : Float) : Types.WQICategory {
    if (score >= 90.0) #Excellent
    else if (score >= 70.0) #Good
    else if (score >= 50.0) #Medium
    else if (score >= 25.0) #Poor
    else #VeryPoor;
  };

  /// Full WQI calculation: params → WQIResult (without persisting).
  public func calculate(
    params : Types.WaterParams,
    locationName : Text,
    timestamp : Types.Timestamp,
  ) : Types.WQIResult {
    let subIndices = computeSubIndices(params);
    let score = calculateScore(subIndices);
    let category = classifyScore(score);
    {
      score;
      category;
      subIndices;
      params;
      timestamp;
      locationName;
    };
  };

  /// Return the simulated water parameters for a predefined location.
  public func getLocationParams(locationId : Types.LocationId) : ?Types.Location {
    LOCATIONS.find(func(loc) { loc.id == locationId });
  };

  /// Return all predefined locations.
  public func allLocations() : [Types.Location] {
    LOCATIONS;
  };
};
