
import React from "react";
import { Document, Page, Text, View, StyleSheet, Svg, Path, Image } from "@react-pdf/renderer";
import { InvoiceFormValues } from "../../lib/schemas";
import { format } from "date-fns";

const PAGE_WIDTH = 595;

const styles = StyleSheet.create({
    page: {
        flexDirection: "column",
        backgroundColor: "#FFFFFF",
        paddingTop: 48,
        paddingHorizontal: 56,
        paddingBottom: 120,
        fontFamily: "Helvetica",
        color: "#1f1f1f",
        fontSize: 11,
        position: "relative",
    },
    topRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 28,
    },
    logoText: {
        textTransform: "uppercase",
        letterSpacing: 1,
        fontSize: 11,
        lineHeight: 1.3,
    },
    logoBox: {
        width: 90,
        height: 36,
        justifyContent: "center",
    },
    logoImage: {
        width: 90,
        height: 36,
        objectFit: "contain",
    },
    invoiceNumber: {
        textTransform: "uppercase",
        letterSpacing: 1,
        fontSize: 11,
    },
    title: {
        fontSize: 46,
        fontWeight: "bold",
        letterSpacing: 2,
        marginBottom: 18,
    },
    dateRow: {
        flexDirection: "row",
        alignItems: "baseline",
        marginBottom: 26,
    },
    label: {
        fontWeight: "bold",
        fontSize: 11,
        marginRight: 8,
    },
    value: {
        fontSize: 11,
    },
    billRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 28,
    },
    billColumn: {
        flex: 1,
    },
    billColumnLeft: {
        marginRight: 40,
    },
    billHeading: {
        fontWeight: "bold",
        marginBottom: 6,
        fontSize: 11,
    },
    billLine: {
        marginBottom: 2,
    },
    table: {
        marginTop: 4,
        marginBottom: 22,
        borderTopWidth: 1,
        borderTopColor: "#e2e2e2",
    },
    tableHeader: {
        flexDirection: "row",
        backgroundColor: "#e9e9e9",
        paddingVertical: 10,
        paddingHorizontal: 12,
        fontSize: 10,
        letterSpacing: 0.6,
    },
    tableRow: {
        flexDirection: "row",
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#e5e5e5",
        fontSize: 11,
    },
    colItem: {
        flex: 4,
    },
    colQty: {
        flex: 1,
        textAlign: "center",
    },
    colPrice: {
        flex: 1,
        textAlign: "right",
    },
    colAmount: {
        flex: 1,
        textAlign: "right",
    },
    totalRow: {
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
        paddingTop: 12,
        paddingHorizontal: 12,
        borderTopWidth: 1,
        borderTopColor: "#d9d9d9",
        marginTop: 4,
    },
    totalLabel: {
        fontWeight: "bold",
        fontSize: 12,
        marginRight: 12,
    },
    totalAmount: {
        fontWeight: "bold",
        fontSize: 12,
        width: 80,
        textAlign: "right",
    },
    paymentBlock: {
        marginTop: 26,
    },
    paymentLine: {
        flexDirection: "row",
        marginBottom: 6,
    },
    waveLight: {
        position: "absolute",
        bottom: -30,
        left: 0,
        width: PAGE_WIDTH,
        height: 200,
    },
    waveDark: {
        position: "absolute",
        bottom: -10,
        left: 0,
        width: PAGE_WIDTH,
        height: 200,
    },
});

interface InvoiceDocumentProps {
    data: InvoiceFormValues;
}

const InvoiceDocument: React.FC<InvoiceDocumentProps> = ({ data }) => {
    const subtotal = data.items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
    const total = subtotal + (subtotal * (data.taxRate || 0)) / 100;
    const invoiceNumber = data.invoiceNumber?.trim() || "000001";
    const logoUrl = data.logoUrl?.trim();
    const currencySymbol = data.currency === "USD"
        ? "$"
        : data.currency
            ? `${data.currency} `
            : "$";

    const formatAmount = (amount: number) => {
        const rounded = Math.round(amount * 100) / 100;
        if (Number.isInteger(rounded)) {
            return `${currencySymbol}${rounded}`;
        }
        return `${currencySymbol}${rounded.toFixed(2)}`;
    };

    return (
        <Document>
            <Page size="A4" style={styles.page}>
                <View style={styles.topRow}>
                    <View style={styles.logoBox}>
                        {logoUrl ? (
                            <Image src={logoUrl} style={styles.logoImage} />
                        ) : (
                            <Text style={styles.logoText}>YOUR{"\n"}LOGO</Text>
                        )}
                    </View>
                    <Text style={styles.invoiceNumber}>NO. {invoiceNumber}</Text>
                </View>

                <Text style={styles.title}>INVOICE</Text>

                <View style={styles.dateRow}>
                    <Text style={styles.label}>Date:</Text>
                    <Text style={styles.value}>{format(new Date(data.issueDate), "dd MMMM, yyyy")}</Text>
                </View>

                <View style={styles.billRow}>
                    <View style={[styles.billColumn, styles.billColumnLeft]}>
                        <Text style={styles.billHeading}>Billed to:</Text>
                        <Text style={styles.billLine}>{data.billTo.name}</Text>
                        {data.billTo.address && <Text style={styles.billLine}>{data.billTo.address}</Text>}
                        {data.billTo.email && <Text style={styles.billLine}>{data.billTo.email}</Text>}
                    </View>
                    <View style={styles.billColumn}>
                        <Text style={styles.billHeading}>From:</Text>
                        <Text style={styles.billLine}>{data.billFrom.name}</Text>
                        {data.billFrom.address && <Text style={styles.billLine}>{data.billFrom.address}</Text>}
                        {data.billFrom.email && <Text style={styles.billLine}>{data.billFrom.email}</Text>}
                    </View>
                </View>

                <View style={styles.table}>
                    <View style={styles.tableHeader}>
                        <Text style={styles.colItem}>Item</Text>
                        <Text style={styles.colQty}>Quantity</Text>
                        <Text style={styles.colPrice}>Price</Text>
                        <Text style={styles.colAmount}>Amount</Text>
                    </View>
                    {data.items.map((item, index) => (
                        <View key={index} style={styles.tableRow}>
                            <Text style={styles.colItem}>{item.description}</Text>
                            <Text style={styles.colQty}>{item.quantity}</Text>
                            <Text style={styles.colPrice}>{formatAmount(item.unitPrice)}</Text>
                            <Text style={styles.colAmount}>{formatAmount(item.quantity * item.unitPrice)}</Text>
                        </View>
                    ))}
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalAmount}>{formatAmount(total)}</Text>
                    </View>
                </View>

                <View style={styles.paymentBlock}>
                    <View style={styles.paymentLine}>
                        <Text style={styles.label}>Payment method:</Text>
                        <Text style={styles.value}>{data.paymentMethod || "Cash"}</Text>
                    </View>
                    <View style={styles.paymentLine}>
                        <Text style={styles.label}>Note:</Text>
                        <Text style={styles.value}>Thank you for choosing us!</Text>
                    </View>
                </View>

                <View style={styles.waveLight} fixed>
                    <Svg width={PAGE_WIDTH} height={200} viewBox="0 0 595 200">
                        <Path
                            d="M0 150 C 120 110 260 180 400 150 C 500 130 540 105 595 95 L595 200 L0 200 Z"
                            fill="#d9d9d9"
                        />
                    </Svg>
                </View>
                <View style={styles.waveDark} fixed>
                    <Svg width={PAGE_WIDTH} height={200} viewBox="0 0 595 200">
                        <Path
                            d="M180 200 C 320 120 470 220 595 150 L595 200 L180 200 Z"
                            fill="#3d3d3d"
                        />
                    </Svg>
                </View>
            </Page>
        </Document>
    );
};

export default InvoiceDocument;
