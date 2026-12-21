import java.util.HashSet;
import java.util.Set;

// Run with java PilotChecks.java. A domain fixture, independent of the web framework.
class PilotChecks {
    record Slot(int show, String seat) {}
    record ScopedSlot(String theater, Slot slot) {}

    static void check(boolean result, String label) {
        if (!result) throw new AssertionError(label);
    }

    public static void main(String[] args) {
        Set<Slot> bookings = new HashSet<>();
        check(bookings.add(new Slot(7, "B4")), "first booking");
        check(!bookings.add(new Slot(7, "B4")), "same business identity, new instance");
        check(bookings.add(new Slot(8, "B4")), "different show");
        Set<String> wrong = new HashSet<>();
        wrong.add("B4");
        check(!wrong.add("B4"), "seat-only mutation wrongly refuses another show");
        Set<ScopedSlot> venues = new HashSet<>();
        check(venues.add(new ScopedSlot("A", new Slot(7, "B4"))), "first theater");
        check(venues.add(new ScopedSlot("B", new Slot(7, "B4"))), "second theater");
        check(!venues.add(new ScopedSlot("B", new Slot(7, "B4"))), "same theater duplicate");
        System.out.println("Reservation identity, negative control and scope change passed");
    }
}
