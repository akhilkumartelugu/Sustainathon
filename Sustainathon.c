#include <stdio.h>

int main() {
    float temperature, humidity, wind_speed;

    scanf("%f %f %f", &temperature, &humidity, &wind_speed);

    if (humidity < 0 || humidity > 100 || wind_speed < 0 || wind_speed > 200) {
        printf("INVALID INPUT");
    }
    else if (temperature >= 35 && humidity <= 30 && wind_speed >= 20) {
        printf("HIGH");
    }
    else if (temperature >= 30 && humidity <= 40) {
        printf("MODERATE");
    }
    else {
        printf("LOW");
    }

    return 0;
}