import List "mo:core/List";
import Types "types/wqi";
import WQIApi "mixins/wqi-api";

actor {
  let history = List.empty<Types.HistoryEntry>();

  include WQIApi(history);
};
